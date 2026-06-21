"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface PayButtonProps {
  orderId: string;
}

export default function PayButton({ orderId }: PayButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePay() {
    if (!confirm("确认模拟支付？")) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: "PUT" });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "支付失败");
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
        onClick={handlePay}
        disabled={loading}
        className="w-full rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-dark disabled:opacity-50 transition-colors"
      >
        {loading ? "处理中..." : "模拟支付"}
      </button>
    </div>
  );
}
