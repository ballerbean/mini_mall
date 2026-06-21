"use client";

import { useState, useEffect, useCallback } from "react";
import { formatCurrency } from "@/lib/utils";

type Order = {
  id: string;
  status: string;
  total: number;
  originalTotal: number;
  discountRate: number;
  createdAt: string;
  user: { email: string; name: string | null };
  items: { id: string; quantity: number; price: number; product: { id: string; name: string } }[];
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "待付款",
  PAID: "已支付",
  SHIPPED: "已发货",
  COMPLETED: "已完成",
  CANCELLED: "已取消",
};

const STATUS_OPTIONS = ["", "PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELLED"];

// 下一状态映射
const NEXT_STATUS: Record<string, { label: string; status: string }[]> = {
  PENDING: [{ label: "支付", status: "PAID" }, { label: "取消", status: "CANCELLED" }],
  PAID: [{ label: "发货", status: "SHIPPED" }, { label: "取消", status: "CANCELLED" }],
  SHIPPED: [{ label: "完成", status: "COMPLETED" }, { label: "取消", status: "CANCELLED" }],
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    params.set("page", String(page));

    const res = await fetch(`/api/admin/orders?${params}`);
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders);
      setTotal(data.total);
    }
    setLoading(false);
  }, [statusFilter, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  async function updateStatus(orderId: string, newStatus: string) {
    setError("");
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "操作失败");
      return;
    }

    fetchOrders();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">加载中...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">订单管理</h2>
          <p className="mt-1 text-sm text-gray-500">共 {total} 笔订单</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s ? STATUS_LABELS[s] || s : "全部状态"}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
          <button className="ml-2 underline" onClick={() => setError("")}>
            关闭
          </button>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-lg border border-gray-200 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">
                  订单号：{order.id.slice(-12).toUpperCase()}
                </p>
                <p className="mt-0.5 text-sm">
                  {order.user.name || order.user.email}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(order.createdAt).toLocaleDateString("zh-CN", {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    order.status === "PENDING"
                      ? "bg-yellow-100 text-yellow-700"
                      : order.status === "PAID"
                        ? "bg-blue-100 text-blue-700"
                        : order.status === "SHIPPED"
                          ? "bg-purple-100 text-purple-700"
                          : order.status === "COMPLETED"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {STATUS_LABELS[order.status] || order.status}
                </span>
              </div>
            </div>

            {/* 商品列表 */}
            <div className="mt-3 border-t border-gray-100 pt-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-1 text-sm"
                >
                  <span className="text-gray-600">{item.product.name}</span>
                  <span className="text-gray-500">
                    {formatCurrency(item.price)} × {item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
              <div className="text-sm">
                {order.discountRate < 1 && (
                  <span className="mr-2 text-gray-400">
                    原价 {formatCurrency(order.originalTotal)}
                  </span>
                )}
                <span className="font-bold text-primary tabular-nums">
                  {formatCurrency(order.total)}
                </span>
              </div>

              {/* 状态操作按钮 */}
              {NEXT_STATUS[order.status] && (
                <div className="flex gap-2">
                  {NEXT_STATUS[order.status].map((action) => (
                    <button
                      key={action.status}
                      onClick={() => updateStatus(order.id, action.status)}
                      className={`rounded-md px-3 py-1 text-xs font-medium ${
                        action.status === "CANCELLED"
                          ? "border border-red-200 text-red-600 hover:bg-red-50"
                          : "bg-primary text-white hover:bg-primary-dark"
                      }`}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {orders.length === 0 && (
          <div className="py-12 text-center text-gray-400">暂无订单</div>
        )}
      </div>

      {/* 分页 */}
      {total > 15 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-md px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-30"
          >
            上一页
          </button>
          <span className="text-sm text-gray-500">{page}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page * 15 >= total}
            className="rounded-md px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-30"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
