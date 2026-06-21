import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import ProductSearch from "@/components/products/ProductSearch";
import CategoryFilter from "@/components/products/CategoryFilter";
import ProductGrid from "@/components/products/ProductGrid";
import Pagination from "@/components/ui/Pagination";
import type { Prisma } from "@prisma/client";

const PAGE_SIZE = 12;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = params.q || "";
  const categorySlug = params.category || "";
  const page = Math.max(1, parseInt(params.page || "1", 10));

  // 查询分类（用于筛选按钮）
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  // 构建查询条件
  const where: Prisma.ProductWhereInput = {};
  if (q) {
    where.name = { contains: q };
  }
  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  // 并行查询商品和总数
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where }),
  ]);

  return (
    <div>
      {/* 搜索框 */}
      <Suspense fallback={<div className="h-10" />}>
        <ProductSearch />
      </Suspense>

      {/* 分类筛选 */}
      <div className="mt-4">
        <Suspense fallback={<div className="h-8" />}>
          <CategoryFilter categories={categories} />
        </Suspense>
      </div>

      {/* 结果统计 */}
      <div className="mt-4 text-sm text-gray-500">
        {q && <span>搜索 &quot;{q}&quot; — </span>}
        共 {total} 件商品
      </div>

      {/* 商品网格 */}
      <div className="mt-4">
        <ProductGrid products={products} />
      </div>

      {/* 分页 */}
      <Suspense fallback={null}>
        <Pagination current={page} total={total} pageSize={PAGE_SIZE} />
      </Suspense>
    </div>
  );
}
