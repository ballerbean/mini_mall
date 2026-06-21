import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

// GET /api/admin/categories — 获取分类列表
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "无权限" }, { status: 403 });
  }

  const categories = await prisma.category.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { products: true } } },
  });

  return NextResponse.json(categories);
}

// POST /api/admin/categories — 创建分类
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "无权限" }, { status: 403 });
  }

  const body = await request.json();
  const { name } = body;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "分类名称不能为空" }, { status: 400 });
  }

  const slug = slugify(name.trim());

  // 检查唯一性
  const existing = await prisma.category.findFirst({
    where: { OR: [{ name: name.trim() }, { slug }] },
  });
  if (existing) {
    return NextResponse.json(
      { error: existing.name === name.trim() ? "分类名称已存在" : "分类标识已存在" },
      { status: 409 }
    );
  }

  const category = await prisma.category.create({
    data: { name: name.trim(), slug },
  });

  return NextResponse.json(category, { status: 201 });
}
