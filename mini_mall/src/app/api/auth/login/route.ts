import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, setSession } from "@/lib/auth";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";

const LOGIN_RATE_LIMIT = 5; // 同一邮箱 15 分钟内最多 5 次失败尝试

// POST /api/auth/login
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { email, password } = body;

  // 基本校验
  if (!email || !password) {
    return NextResponse.json(
      { error: "邮箱或密码错误" },
      { status: 401 }
    );
  }

  // 速率限制 — 按邮箱限流，防止暴力破解
  const normalizedEmail = email.toLowerCase().trim();
  const rateLimitKey = `login:${normalizedEmail}`;
  const rateCheck = checkRateLimit(rateLimitKey, LOGIN_RATE_LIMIT);
  if (!rateCheck.allowed) {
    const minutes = Math.ceil((rateCheck.retryAfter ?? 900) / 60);
    return NextResponse.json(
      {
        error: `尝试次数过多，请 ${minutes} 分钟后重试`,
      },
      { status: 429 }
    );
  }

  // 查找用户（email 已做小写归一化，与注册一致）
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, email: true, password: true, role: true },
  });

  // 统一错误消息 — 不区分"用户不存在"和"密码错误"，防止撞库
  if (!user) {
    return NextResponse.json(
      { error: "邮箱或密码错误" },
      { status: 401 }
    );
  }

  // 验证密码
  const valid = await verifyPassword(password, user.password);
  if (!valid) {
    return NextResponse.json(
      { error: "邮箱或密码错误" },
      { status: 401 }
    );
  }

  // 登录成功，清除速率限制计数
  resetRateLimit(rateLimitKey);

  // 写入 session cookie
  await setSession(user.id, user.role);

  return NextResponse.json({
    user: { id: user.id, email: user.email, role: user.role },
  });
}
