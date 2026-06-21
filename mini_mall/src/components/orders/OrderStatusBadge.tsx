const STATUS_MAP: Record<string, { label: string; className: string }> = {
  PENDING: { label: "待付款", className: "bg-yellow-100 text-yellow-700" },
  PAID: { label: "已支付", className: "bg-blue-100 text-blue-700" },
  SHIPPED: { label: "已发货", className: "bg-purple-100 text-purple-700" },
  COMPLETED: { label: "已完成", className: "bg-green-100 text-green-700" },
  CANCELLED: { label: "已取消", className: "bg-gray-100 text-gray-500" },
};

interface OrderStatusBadgeProps {
  status: string;
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = STATUS_MAP[status] || { label: status, className: "bg-gray-100 text-gray-500" };

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}
