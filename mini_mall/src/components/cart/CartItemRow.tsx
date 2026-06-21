"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";

interface CartItemRowProps {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string | null;
  stock: number;
  quantity: number;
}

export default function CartItemRow({
  id,
  productId,
  name,
  price,
  image,
  stock,
  quantity,
}: CartItemRowProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function updateQuantity(newQty: number) {
    if (newQty === quantity) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/cart/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQty }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "更新失败");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("网络错误");
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("确定要移除这件商品吗？")) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/cart/${id}`, { method: "DELETE" });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "删除失败");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("网络错误");
      setLoading(false);
    }
  }

  return (
    <div className="relative flex items-center gap-4 border-b border-gray-100 py-4">
      {/* 商品图片 */}
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-gray-400">
            暂无
          </div>
        )}
      </div>

      {/* 商品信息 */}
      <div className="min-w-0 flex-1">
        <Link
          href={`/products/${productId}`}
          className="truncate text-sm font-medium text-gray-900 hover:text-primary"
        >
          {name}
        </Link>
        <p className="mt-0.5 text-sm text-primary">{formatCurrency(price)}</p>
      </div>

      {/* 数量控制 */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => updateQuantity(quantity - 1)}
          disabled={loading || quantity <= 1}
          className="flex h-8 w-8 items-center justify-center rounded border border-gray-300 text-gray-500 hover:bg-gray-50 disabled:opacity-30"
        >
          −
        </button>
        <span className="w-8 text-center text-sm tabular-nums">{quantity}</span>
        <button
          onClick={() => updateQuantity(quantity + 1)}
          disabled={loading || quantity >= stock}
          className="flex h-8 w-8 items-center justify-center rounded border border-gray-300 text-gray-500 hover:bg-gray-50 disabled:opacity-30"
        >
          +
        </button>
      </div>

      {/* 小计 */}
      <span className="w-20 text-right text-sm font-medium tabular-nums">
        {formatCurrency(price * quantity)}
      </span>

      {/* 删除 */}
      <button
        onClick={handleDelete}
        disabled={loading}
        className="text-xs text-gray-400 hover:text-red-500 disabled:opacity-30"
      >
        删除
      </button>

      {/* 错误提示 */}
      {error && (
        <div className="absolute right-0 top-0 rounded bg-red-50 px-2 py-1 text-xs text-red-600">
          {error}
        </div>
      )}
    </div>
  );
}
