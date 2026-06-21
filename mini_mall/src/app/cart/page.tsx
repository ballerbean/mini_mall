import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CartItemRow from "@/components/cart/CartItemRow";
import CartSummary from "@/components/cart/CartSummary";

export const metadata: Metadata = {
  title: "购物车 - Mini Mall",
};

export default async function CartPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500">请先登录后查看购物车</p>
        <Link
          href="/login"
          className="mt-4 rounded-md bg-primary px-6 py-2 text-sm text-white hover:bg-primary-dark"
        >
          去登录
        </Link>
      </div>
    );
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: user.id },
    include: {
      items: {
        include: {
          product: {
            include: { category: true },
          },
        },
        orderBy: { id: "desc" },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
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
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"
          />
        </svg>
        <p className="text-gray-500">购物车是空的</p>
        <Link
          href="/"
          className="mt-4 rounded-md bg-primary px-6 py-2 text-sm text-white hover:bg-primary-dark"
        >
          去逛逛
        </Link>
      </div>
    );
  }

  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">购物车</h1>
      <p className="mt-1 text-sm text-gray-500">
        共 {cart.items.length} 种商品
      </p>

      {/* 商品列表 */}
      <div className="mt-6">
        {/* 表头 */}
        <div className="flex items-center gap-4 border-b border-gray-200 pb-3 text-xs text-gray-400">
          <span className="w-20 shrink-0">商品</span>
          <span className="flex-1" />
          <span className="w-[108px] text-center">数量</span>
          <span className="w-20 text-right">小计</span>
          <span className="w-10" />
        </div>

        {cart.items.map((item) => (
          <CartItemRow
            key={item.id}
            id={item.id}
            productId={item.product.id}
            name={item.product.name}
            price={item.product.price}
            image={item.product.image}
            stock={item.product.stock}
            quantity={item.quantity}
          />
        ))}
      </div>

      {/* 底部汇总 + 下单按钮 */}
      <div className="mt-6 space-y-4">
        <CartSummary
          subtotal={subtotal}
          membershipLevel={user.membershipLevel}
        />

        <button
          className="w-full rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-dark transition-colors"
        >
          提交订单
        </button>
      </div>
    </div>
  );
}
