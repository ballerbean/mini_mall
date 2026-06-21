import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PATHS = ["/admin", "/cart", "/checkout", "/orders"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("session");

  // 检查是否匹配受保护路径
  const isProtected = PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );

  if (isProtected && !sessionCookie?.value) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Admin 路径的 role 校验由 admin layout 中的 getCurrentUser() 完成
  // getCurrentUser() 会验证 HMAC 签名 + 查询数据库，middleware 层面不做未签名校验

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/orders/:path*",
  ],
};
