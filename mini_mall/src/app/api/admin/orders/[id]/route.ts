import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, requireAdmin } from "@/lib/auth";

// 状态流转规则
const VALID_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["COMPLETED", "CANCELLED"],
};

// PUT /api/admin/orders/[id] — 更新订单状态
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  const error = requireAdmin(session);
  if (error) return error;

  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!order) {
    return NextResponse.json({ error: "订单不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { status: newStatus } = body;

  if (!newStatus || typeof newStatus !== "string") {
    return NextResponse.json({ error: "缺少目标状态" }, { status: 400 });
  }

  const allowed = VALID_TRANSITIONS[order.status];
  if (!allowed || !allowed.includes(newStatus)) {
    return NextResponse.json(
      { error: `不能从 ${order.status} 变更为 ${newStatus}` },
      { status: 400 }
    );
  }

  const updated = await prisma.order.update({
    where: { id },
    data: { status: newStatus },
    include: {
      user: { select: { id: true, email: true, name: true } },
      items: {
        include: { product: { select: { id: true, name: true } } },
      },
    },
  });

  return NextResponse.json({ order: updated });
}
