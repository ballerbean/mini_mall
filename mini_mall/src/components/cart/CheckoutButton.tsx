"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CheckoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCheckout() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/orders", { method: "POST" });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "下单失败");
        setLoading(false);
        return;
      }

      const data = await res.json();
      router.push(`/orders/${data.order.id}`);
    } catch {
      setError("网络错误，请重试");
      setLoading(false);
    }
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
      <button
        onClick={handleCheckout}
        disabled={loading}
        className="w-full rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50 transition-colors"
      >
        {loading ? "处理中..." : "提交订单"}
      </button>
    </div>
  );
}
