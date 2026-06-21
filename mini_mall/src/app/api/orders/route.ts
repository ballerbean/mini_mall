import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getMembershipTier } from "@/lib/membership";

// GET /api/orders — 我的订单列表
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const pageSize = 10;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId: session.userId },
      include: {
        items: {
          include: { product: { select: { id: true, name: true, image: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where: { userId: session.userId } }),
  ]);

  return NextResponse.json({
    orders,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}

// POST /api/orders — 从购物车创建订单（核心事务）
export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  // 获取购物车
  const cart = await prisma.cart.findUnique({
    where: { userId: session.userId },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ error: "购物车为空" }, { status: 400 });
  }

  // 校验库存（事务外先快速失败，避免进入事务后回滚）
  for (const item of cart.items) {
    // 重新读取最新库存，防止购物车陈旧数据
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
      select: { stock: true, name: true, price: true },
    });
    if (!product) {
      return NextResponse.json(
        { error: `商品 "${item.product.name}" 已下架` },
        { status: 400 }
      );
    }
    if (product.stock < item.quantity) {
      return NextResponse.json(
        {
          error: `"${product.name}" 库存不足（需要 ${item.quantity} 件，剩余 ${product.stock} 件）`,
        },
        { status: 400 }
      );
    }
    // 更新 item.product 为最新数据（价格可能已变更）
    item.product.price = product.price;
    item.product.stock = product.stock;
  }

  // 获取当前会员等级
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { membershipLevel: true },
  });
  const tier = getMembershipTier(user?.membershipLevel ?? 0);

  // 计算金额
  const originalTotal = cart.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const discountRate = tier.discount;
  const total = Math.round(originalTotal * discountRate * 100) / 100;

  // 核心事务：创建订单 + 扣库存 + 清空购物车 + 累计消费 + 升级会员
  try {
    const order = await prisma.$transaction(async (tx) => {
      // 1. 创建订单
      const newOrder = await tx.order.create({
        data: {
          userId: session.userId,
          status: "PENDING",
          originalTotal,
          discountRate,
          total,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              // 冻结折后单价
              price: Math.round(item.product.price * discountRate * 100) / 100,
            })),
          },
        },
        include: {
          items: {
            include: { product: { select: { id: true, name: true, image: true } } },
          },
        },
      });

      // 2. 扣减库存
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // 3. 清空购物车
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      // 4. 累计消费（按原价）+ 重算会员等级（合并为一次 update）
      const currentUser = await tx.user.findUnique({
        where: { id: session.userId },
        select: { totalSpent: true },
      });
      const newTotalSpent = (currentUser?.totalSpent ?? 0) + originalTotal;
      const newTier = getMembershipTier(newTotalSpent);

      await tx.user.update({
        where: { id: session.userId },
        data: {
          totalSpent: newTotalSpent,
          membershipLevel: newTier.level,
        },
      });

      return newOrder;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (e) {
    console.error("Order creation failed:", e);
    return NextResponse.json({ error: "下单失败，请重试" }, { status: 500 });
  }
}
