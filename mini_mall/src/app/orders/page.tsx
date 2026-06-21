import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

export const metadata: Metadata = {
  title: "我的订单 - Mini Mall",
};

const PAGE_SIZE = 10;

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500">请先登录后查看订单</p>
        <Link
          href="/login"
          className="mt-4 rounded-md bg-primary px-6 py-2 text-sm text-white hover:bg-primary-dark"
        >
          去登录
        </Link>
      </div>
    );
  }

  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page || "1", 10));

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, image: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.order.count({ where: { userId: user.id } }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <svg
          className="mb-4 h-16 w-16 text-gray-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <p className="text-gray-500">还没有订单</p>
        <Link
          href="/"
          className="mt-4 rounded-md bg-primary px-6 py-2 text-sm text-white hover:bg-primary-dark"
        >
          去逛逛
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">我的订单</h1>
      <p className="mt-1 text-sm text-gray-500">共 {total} 笔订单</p>

      <div className="mt-6 space-y-4">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/orders/${order.id}`}
            className="block rounded-lg border border-gray-200 p-4 transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">
                  订单号：{order.id.slice(-12).toUpperCase()}
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {new Date(order.createdAt).toLocaleDateString("zh-CN", {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            {/* 商品缩略 */}
            <div className="mt-3 flex items-center gap-2">
              {order.items.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="h-12 w-12 shrink-0 overflow-hidden rounded bg-gray-100"
                >
                  {item.product.image ? (
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-400">
                      暂无
                    </div>
                  )}
                </div>
              ))}
              {order.items.length > 4 && (
                <span className="text-xs text-gray-400">
                  +{order.items.length - 4} 件
                </span>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                共 {order.items.length} 种商品
              </span>
              <span className="text-base font-bold text-primary tabular-nums">
                {formatCurrency(order.total)}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/orders?page=${page - 1}`}
              className="rounded-md px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
            >
              上一页
            </Link>
          )}
          <span className="text-sm text-gray-500">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/orders?page=${page + 1}`}
              className="rounded-md px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
            >
              下一页
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
