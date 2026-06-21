"use client";

// 客户端 Provider 容器 — 无需 SessionProvider（已改用 Cookie Session）

export default function Providers({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
