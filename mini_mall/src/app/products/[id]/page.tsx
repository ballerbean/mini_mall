import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AddToCartButton from "@/components/cart/AddToCartButton";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    select: { name: true, description: true },
  });

  if (!product) {
    return { title: "商品不存在 - Mini Mall" };
  }

  return {
    title: `${product.name} - Mini Mall`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* 面包屑 */}
      <nav className="mb-6 text-sm text-gray-500">
        <Link href="/" className="hover:text-primary">
          首页
        </Link>
        <span className="mx-2">/</span>
        {product.category && (
          <>
            <Link
              href={`/?category=${product.category.slug}`}
              className="hover:text-primary"
            >
              {product.category.name}
            </Link>
            <span className="mx-2">/</span>
          </>
        )}
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        {/* 商品图片 */}
        <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
              暂无图片
            </div>
          )}
        </div>

        {/* 商品信息 */}
        <div className="flex flex-col">
          {product.category && (
            <span className="mb-1 inline-block w-fit rounded-full bg-gray-100 px-3 py-0.5 text-xs text-gray-600">
              {product.category.name}
            </span>
          )}
          <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
          <p className="mt-4 text-3xl font-bold text-primary">
            {formatCurrency(product.price)}
          </p>

          {/* 库存状态 */}
          <div className="mt-4">
            {product.stock > 0 ? (
              <span className="text-sm text-green-600">
                有货（库存 {product.stock} 件）
              </span>
            ) : (
              <span className="text-sm text-red-500">暂时缺货</span>
            )}
          </div>

          {/* 描述 */}
          <div className="mt-6 border-t border-gray-100 pt-6">
            <h3 className="text-sm font-medium text-gray-900">商品描述</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              {product.description}
            </p>
          </div>

          {/* 加入购物车 */}
          <div className="mt-auto pt-6">
            <AddToCartButton
              productId={product.id}
              stock={product.stock}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
