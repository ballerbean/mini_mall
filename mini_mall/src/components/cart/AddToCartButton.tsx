"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface AddToCartButtonProps {
  productId: string;
  stock: number;
}

// 桩组件 — Phase 4 会完整实现 Server Action 调用
export default function AddToCartButton({
  productId: _productId,
  stock,
}: AddToCartButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleAdd() {
    setLoading(true);
    // TODO: Phase 4 实现 addToCart Server Action
    router.push("/login");
    setLoading(false);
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
    <button
      onClick={handleAdd}
      disabled={loading}
      className="w-full rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50 transition-colors"
    >
      {loading ? "处理中..." : "加入购物车"}
    </button>
  );
}
