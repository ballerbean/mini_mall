import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// GET /api/cart — 获取当前用户购物车
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: session.userId },
    include: {
      items: {
        include: {
          product: { include: { category: true } },
        },
        orderBy: { id: "desc" },
      },
    },
  });

  if (!cart) {
    return NextResponse.json({ cart: null, items: [] });
  }

  return NextResponse.json({ cart: { id: cart.id }, items: cart.items });
}

// POST /api/cart — 加入购物车
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const body = await request.json();
  const { productId, quantity = 1 } = body;

  if (!productId) {
    return NextResponse.json({ error: "缺少商品ID" }, { status: 400 });
  }

  if (typeof quantity !== "number" || quantity < 1) {
    return NextResponse.json({ error: "数量不合法" }, { status: 400 });
  }

  // 校验商品存在且库存充足
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, stock: true, name: true },
  });

  if (!product) {
    return NextResponse.json({ error: "商品不存在" }, { status: 404 });
  }

  if (product.stock < quantity) {
    return NextResponse.json(
      { error: `"${product.name}" 库存不足（剩余 ${product.stock} 件）` },
      { status: 400 }
    );
  }

  // 事务：懒创建购物车 + upsert 购物车项，防止并发 TOCTOU
  try {
    const result = await prisma.$transaction(async (tx) => {
      let cart = await tx.cart.findUnique({
        where: { userId: session.userId },
        select: { id: true },
      });

      if (!cart) {
        cart = await tx.cart.create({
          data: { userId: session.userId },
          select: { id: true },
        });
      }

      const existing = await tx.cartItem.findUnique({
        where: {
          cartId_productId: { cartId: cart.id, productId },
        },
        select: { id: true, quantity: true },
      });

      if (existing) {
        const newQuantity = existing.quantity + quantity;
        if (newQuantity > product.stock) {
          throw new Error(
            `"${product.name}" 库存不足（购物车已有 ${existing.quantity} 件，剩余库存 ${product.stock} 件）`
          );
        }
        await tx.cartItem.update({
          where: { id: existing.id },
          data: { quantity: newQuantity },
        });
      } else {
        await tx.cartItem.create({
          data: { cartId: cart.id, productId, quantity },
        });
      }

      return tx.cart.findUnique({
        where: { id: cart.id },
        include: {
          items: {
            include: { product: { include: { category: true } } },
          },
        },
      });
    });

    if (!result) {
      return NextResponse.json({ error: "操作失败" }, { status: 500 });
    }

    return NextResponse.json(
      { cart: { id: result.id }, items: result.items },
      { status: 200 }
    );
  } catch (e) {
    if (e instanceof Error) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    return NextResponse.json({ error: "操作失败" }, { status: 500 });
  }
}
