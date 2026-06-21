import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

export default async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold text-primary">
          Mini Mall
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="hover:text-primary">
            首页
          </Link>
          <Link href="/cart" className="hover:text-primary">
            购物车
          </Link>
          {user ? (
            <>
              <Link href="/account" className="hover:text-primary">
                个人中心
              </Link>
              <Link href="/orders" className="hover:text-primary">
                我的订单
              </Link>
              {user.role === "admin" && (
                <Link href="/admin" className="hover:text-primary">
                  后台管理
                </Link>
              )}
              <span className="text-gray-400">|</span>
              <span className="text-gray-600">
                {user.membershipLevel > 0
                  ? `心悦${user.membershipLevel}级`
                  : "普通会员"}
              </span>
              <span className="text-gray-600">
                {user.name || user.email}
              </span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-primary">
                登录
              </Link>
              <Link href="/register" className="hover:text-primary">
                注册
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
