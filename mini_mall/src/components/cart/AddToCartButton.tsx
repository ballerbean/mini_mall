"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface AddToCartButtonProps {
  productId: string;
  stock: number;
}

export default function AddToCartButton({
  productId,
  stock,
}: AddToCartButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  async function handleAdd() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "加入购物车失败");
        setLoading(false);
        return;
      }

      router.push("/cart");
    } catch {
      setError("网络错误，请重试");
      setLoading(false);
    }
  }

  if (stock <= 0) {
    return (
      <button
        disabled
        className="w-full rounded-lg bg-gray-300 px-6 py-3 text-sm font-medium text-gray-500 cursor-not-allowed"
      >
        暂时缺货
      </button>
    );
  }

  return (
    <div>
      {error && (
        <div className="mb-3 rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
          <button className="ml-2 underline" onClick={() => setError("")}>
            关闭
          </button>
        </div>
      )}
      <div className="flex gap-2">
        <div className="flex items-center rounded-lg border border-gray-300">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-3 text-sm text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            −
          </button>
          <span className="w-10 text-center text-sm tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            className="px-3 py-3 text-sm text-gray-500 hover:text-gray-700"
            disabled={loading}
          >
            +
          </button>
        </div>
        <button
          onClick={handleAdd}
          disabled={loading}
          className="flex-1 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50 transition-colors"
        >
          {loading ? "处理中..." : "加入购物车"}
        </button>
      </div>
    </div>
  );
}
