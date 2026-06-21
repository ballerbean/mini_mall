import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { registerSchema } from "@/lib/validations";

// POST /api/auth/register
export async function POST(request: NextRequest) {
  const body = await request.json();

  // Zod 校验
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { email, password, name } = parsed.data;
  const normalizedEmail = email.toLowerCase().trim();

  // 检查邮箱唯一
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return NextResponse.json(
      { error: "该邮箱已被注册" },
      { status: 409 }
    );
  }

  // 哈希密码
  const hashed = await hashPassword(password);

  const user = await prisma.user.create({
    data: { email: normalizedEmail, password: hashed, name: name || null },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  return NextResponse.json({ user }, { status: 201 });
}
