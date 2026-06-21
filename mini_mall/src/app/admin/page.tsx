import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function AdminDashboard() {
  const [productCount, orderCount, userCount, revenueResult] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count(),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: "CANCELLED" } },
    }),
  ]);

  const stats = [
    { label: "商品总数", value: productCount },
    { label: "订单总数", value: orderCount },
    { label: "用户总数", value: userCount },
    {
      label: "销售额",
      value: formatCurrency(revenueResult._sum.total || 0),
    },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold">仪表盘</h2>
      <p className="mt-1 text-sm text-gray-500">商城概览数据</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-gray-200 bg-white p-4"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
