import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// PUT /api/cart/[id] — 修改购物车项数量
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { quantity } = body;

  if (typeof quantity !== "number" || quantity < 0) {
    return NextResponse.json({ error: "数量不合法" }, { status: 400 });
  }

  // 查找该项并校验归属
  const item = await prisma.cartItem.findUnique({
    where: { id },
    include: { cart: true, product: true },
  });

  if (!item || item.cart.userId !== session.userId) {
    return NextResponse.json({ error: "购物车项不存在" }, { status: 404 });
  }

  if (quantity === 0) {
    // 数量为 0 相当于删除
    await prisma.cartItem.delete({ where: { id } });
  } else {
    // 检查库存
    if (quantity > item.product.stock) {
      return NextResponse.json(
        {
          error: `"${item.product.name}" 库存不足（剩余 ${item.product.stock} 件）`,
        },
        { status: 400 }
      );
    }

    await prisma.cartItem.update({
      where: { id },
      data: { quantity },
    });
  }

  // 返回更新后的购物车
  const cart = await prisma.cart.findUnique({
    where: { id: item.cartId },
    include: {
      items: {
        include: {
          product: { include: { category: true } },
        },
      },
    },
  });

  if (!cart) {
    return NextResponse.json({ error: "购物车不存在" }, { status: 500 });
  }

  return NextResponse.json({ cart: { id: cart.id }, items: cart.items });
}

// DELETE /api/cart/[id] — 删除购物车项
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;

  const item = await prisma.cartItem.findUnique({
    where: { id },
    include: { cart: true },
  });

  if (!item || item.cart.userId !== session.userId) {
    return NextResponse.json({ error: "购物车项不存在" }, { status: 404 });
  }

  await prisma.cartItem.delete({ where: { id } });

  // 返回更新后的购物车
  const cart = await prisma.cart.findUnique({
    where: { id: item.cartId },
    include: {
      items: {
        include: {
          product: { include: { category: true } },
        },
      },
    },
  });

  if (!cart) {
    return NextResponse.json({ error: "购物车不存在" }, { status: 500 });
  }

  return NextResponse.json({ cart: { id: cart.id }, items: cart.items });
}
