import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMembershipTier, MEMBERSHIP_TIERS } from "@/lib/membership";
import { formatCurrency } from "@/lib/utils";
import ProfileForm from "./ProfileForm";
import ChangePasswordForm from "./ChangePasswordForm";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // 统计订单数量
  const orderCount = await prisma.order.count({
    where: { userId: user.id },
  });

  const currentTier = getMembershipTier(user.totalSpent);
  const nextTier = MEMBERSHIP_TIERS.find((t) => t.level > currentTier.level);
  const progressPct = nextTier
    ? Math.min(
        100,
        Math.round(
          ((user.totalSpent - currentTier.minSpent) /
            (nextTier.minSpent - currentTier.minSpent)) *
            100
        )
      )
    : 100;

  const joinDate = new Date(user.createdAt).toLocaleDateString("zh-CN");

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold">个人中心</h1>

      {/* 基本信息卡片 */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-4">
          {/* 头像占位 */}
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
            {(user.name || user.email).charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold">{user.name || "未设置昵称"}</h2>
            <p className="text-sm text-gray-500">{user.email}</p>
            <p className="mt-0.5 text-xs text-gray-400">
              {user.role === "admin" ? "管理员" : "普通用户"} ·{" "}
              {joinDate} 加入
            </p>
          </div>
          <ProfileForm currentName={user.name} />
        </div>

        {/* 快捷统计 */}
        <div className="mt-4 flex gap-4 border-t border-gray-100 pt-4">
          <div className="flex-1 text-center">
            <p className="text-2xl font-bold text-primary">{orderCount}</p>
            <p className="text-xs text-gray-500">订单数</p>
          </div>
          <div className="flex-1 text-center">
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(user.totalSpent)}
            </p>
            <p className="text-xs text-gray-500">累计消费</p>
          </div>
        </div>
      </div>

      {/* 会员等级卡片 */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">会员等级</h3>
          <span
            className={`rounded-full px-3 py-0.5 text-xs font-medium ${
              currentTier.level > 0
                ? "bg-amber-100 text-amber-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {currentTier.name}
          </span>
        </div>

        <div className="mt-3">
          <div className="flex justify-between text-sm">
            <span>当前折扣</span>
            <span className="font-medium text-primary">
              {currentTier.discount === 1.0
                ? "无折扣"
                : `${(currentTier.discount * 10).toFixed(1)} 折`}
            </span>
          </div>
        </div>

        {/* 升级进度 */}
        {nextTier && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>{formatCurrency(user.totalSpent)}</span>
              <span>
                升级至 {nextTier.name} 还需{" "}
                {formatCurrency(nextTier.minSpent - user.totalSpent)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-amber-400 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-gray-400">
              {nextTier.name}享受
              {(nextTier.discount * 10).toFixed(1)} 折优惠，消费满{" "}
              {formatCurrency(nextTier.minSpent)} 自动升级
            </p>
          </div>
        )}

        {!nextTier && (
          <p className="mt-4 text-sm text-gray-400">
            已到达最高会员等级，享受最优折扣 🎉
          </p>
        )}
      </div>

      {/* 修改密码 */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="font-semibold">修改密码</h3>
        <div className="mt-4">
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}
