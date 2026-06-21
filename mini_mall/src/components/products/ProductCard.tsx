import Link from "next/link";
import { formatCurrency } from "@/lib/utils";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  image: string | null;
  stock: number;
  category?: { name: string } | null;
}

export default function ProductCard({
  id,
  name,
  price,
  image,
  stock,
  category,
}: ProductCardProps) {
  return (
    <Link
      href={`/products/${id}`}
      className="group block rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-md"
    >
      {/* 商品图片 */}
      <div className="aspect-square overflow-hidden rounded-t-lg bg-gray-100">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            暂无图片
          </div>
        )}
      </div>

      {/* 商品信息 */}
      <div className="p-3">
        <h3 className="truncate text-sm font-medium text-gray-900">{name}</h3>
        {category && (
          <p className="mt-0.5 text-xs text-gray-400">{category.name}</p>
        )}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-bold text-primary">
            {formatCurrency(price)}
          </span>
          {stock === 0 ? (
            <span className="text-xs text-red-500">缺货</span>
          ) : (
            <span className="text-xs text-gray-400">库存 {stock}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
