import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import PayButton from "./PayButton";

interface OrderDetailProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: OrderDetailProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `订单 ${id.slice(-8).toUpperCase()} - Mini Mall` };
}

export default async function OrderDetailPage({ params }: OrderDetailProps) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500">请先登录</p>
        <Link
          href="/login"
          className="mt-4 rounded-md bg-primary px-6 py-2 text-sm text-white hover:bg-primary-dark"
        >
          去登录
        </Link>
      </div>
    );
  }

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, image: true } },
        },
      },
    },
  });

  if (!order || order.userId !== user.id) {
    notFound();
  }

  const discountAmount = order.originalTotal - order.total;

  return (
    <div className="mx-auto max-w-3xl">
      {/* 面包屑 */}
      <nav className="mb-4 text-sm text-gray-500">
        <Link href="/orders" className="hover:text-primary">
          我的订单
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900">
          订单 {order.id.slice(-8).toUpperCase()}
        </span>
      </nav>

      {/* 订单状态 + 时间 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">订单详情</h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <span className="text-sm text-gray-400">
          {new Date(order.createdAt).toLocaleDateString("zh-CN", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>

      <p className="mt-1 text-xs text-gray-400">
        订单号：{order.id}
      </p>

      {/* 商品列表 */}
      <div className="mt-6 border-t border-gray-200">
        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 border-b border-gray-100 py-4"
          >
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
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

            <div className="min-w-0 flex-1">
              <Link
                href={`/products/${item.product.id}`}
                className="truncate text-sm font-medium text-gray-900 hover:text-primary"
              >
                {item.product.name}
              </Link>
              <div className="mt-1 flex items-center gap-4 text-sm">
                <span className="text-primary tabular-nums">
                  {formatCurrency(item.price)}
                </span>
                <span className="text-gray-400">× {item.quantity}</span>
              </div>
            </div>

            <span className="text-sm font-medium tabular-nums">
              {formatCurrency(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      {/* 金额明细 */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">商品原价</span>
          <span className="tabular-nums">
            {formatCurrency(order.originalTotal)}
          </span>
        </div>

        {order.discountRate < 1 && (
          <div className="mt-2 flex justify-between text-sm">
            <span className="text-gray-600">
              会员折扣
              <span className="ml-1 text-xs">
                ({(order.discountRate * 10).toFixed(1)}折)
              </span>
            </span>
            <span className="tabular-nums text-green-600">
              -{formatCurrency(discountAmount)}
            </span>
          </div>
        )}

        <div className="mt-3 flex justify-between border-t border-gray-200 pt-3">
          <span className="text-base font-medium">实付</span>
          <span className="text-lg font-bold text-primary tabular-nums">
            {formatCurrency(order.total)}
          </span>
        </div>
      </div>

      {/* 操作按钮 */}
      {order.status === "PENDING" && (
        <div className="mt-6">
          <PayButton orderId={order.id} />
        </div>
      )}

      {/* 返回 */}
      <div className="mt-4">
        <Link
          href="/orders"
          className="text-sm text-gray-500 hover:text-primary"
        >
          ← 返回订单列表
        </Link>
      </div>
    </div>
  );
}
