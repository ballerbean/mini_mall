import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/categories — 公开分类列表（含商品数量）
export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: true } },
    },
  });

  return NextResponse.json(categories);
}
