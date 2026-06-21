import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAdmin } from "@/lib/auth";
import { productSchema } from "@/lib/validations";

// GET /api/admin/products/[id] — 商品详情
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const error = requireAdmin(session);
  if (error) return error;

  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });

  if (!product) {
    return NextResponse.json({ error: "商品不存在" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

// PUT /api/admin/products/[id] — 更新商品
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const error = requireAdmin(session);
  if (error) return error;

  const { id } = await params;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "商品不存在" }, { status: 404 });
  }

  const body = await request.json();

  // 拒绝空对象
  if (Object.keys(body).length === 0) {
    return NextResponse.json({ error: "未提供任何更新字段" }, { status: 400 });
  }

  const parsed = productSchema.partial().safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const product = await prisma.product.update({
    where: { id },
    data: parsed.data,
    include: { category: { select: { id: true, name: true } } },
  });

  return NextResponse.json({ product });
}

// DELETE /api/admin/products/[id] — 删除商品
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const error = requireAdmin(session);
  if (error) return error;

  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: { _count: { select: { orderItems: true } } },
  });

  if (!product) {
    return NextResponse.json({ error: "商品不存在" }, { status: 404 });
  }

  if (product._count.orderItems > 0) {
    return NextResponse.json(
      { error: "该商品已有订单记录，无法删除" },
      { status: 400 }
    );
  }

  await prisma.product.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
