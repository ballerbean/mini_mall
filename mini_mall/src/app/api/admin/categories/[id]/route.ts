import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";

function requireAdmin(session: { userId: string; role: string } | null) {
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "无权限" }, { status: 403 });
  }
  return null;
}

// GET /api/admin/categories/[id] — 获取分类详情
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const error = requireAdmin(session);
  if (error) return error;

  const { id } = await params;
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!category) {
    return NextResponse.json({ error: "分类不存在" }, { status: 404 });
  }

  return NextResponse.json(category);
}

// PUT /api/admin/categories/[id] — 更新分类
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const error = requireAdmin(session);
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const { name } = body;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
  }

  const slug = slugify(name.trim());

  // 检查名称/标识是否已被其他分类占用
  const existing = await prisma.category.findFirst({
    where: {
      OR: [{ name: name.trim() }, { slug }],
      NOT: { id },
    },
  });
  if (existing) {
    return NextResponse.json(
      { error: existing.name === name.trim() ? "分类名称已存在" : "分类标识已存在" },
      { status: 409 }
    );
  }

  const category = await prisma.category.update({
    where: { id },
    data: { name: name.trim(), slug },
  });

  return NextResponse.json(category);
}

// DELETE /api/admin/categories/[id] — 删除分类
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const error = requireAdmin(session);
  if (error) return error;

  const { id } = await params;

  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });

  if (!category) {
    return NextResponse.json({ error: "分类不存在" }, { status: 404 });
  }

  if (category._count.products > 0) {
    return NextResponse.json(
      { error: "该分类下存在商品，无法删除" },
      { status: 400 }
    );
  }

  await prisma.category.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
