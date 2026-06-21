import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAdmin } from "@/lib/auth";
import { productSchema } from "@/lib/validations";

// GET /api/admin/products — 商品列表（支持搜索、分类筛选、分页）
export async function GET(request: NextRequest) {
  const session = await getSession();
  const error = requireAdmin(session);
  if (error) return error;

  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const pageSize = 10;

  const where: Record<string, unknown> = {};
  if (q) {
    where.name = { contains: q };
  }
  if (categoryId) {
    where.categoryId = categoryId;
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    products,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}

// POST /api/admin/products — 创建商品
export async function POST(request: NextRequest) {
  const session = await getSession();
  const error = requireAdmin(session);
  if (error) return error;

  const body = await request.json();
  const parsed = productSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const product = await prisma.product.create({
    data: parsed.data,
    include: { category: { select: { id: true, name: true } } },
  });

  return NextResponse.json({ product }, { status: 201 });
}
