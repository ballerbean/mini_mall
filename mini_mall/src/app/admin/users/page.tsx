"use client";

import { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/utils";

type User = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  membershipLevel: number;
  totalSpent: number;
  createdAt: string;
};

const TIER_NAMES: Record<number, string> = {
  0: "普通会员",
  1: "心悦1级",
  2: "心悦2级",
  3: "心悦3级",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/users")
      .then((res) => res.json())
      .then((data) => setUsers(data.users))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">加载中...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">用户管理</h2>
          <p className="mt-1 text-sm text-gray-500">共 {users.length} 位用户</p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-2 pr-4 font-medium text-gray-600">用户</th>
              <th className="py-2 pr-4 font-medium text-gray-600">邮箱</th>
              <th className="py-2 pr-4 font-medium text-gray-600">角色</th>
              <th className="py-2 pr-4 font-medium text-gray-600">会员等级</th>
              <th className="py-2 pr-4 font-medium text-gray-600">累计消费</th>
              <th className="py-2 font-medium text-gray-600">注册时间</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-gray-100">
                <td className="py-3 pr-4">
                  <span className="font-medium">{u.name || "-"}</span>
                </td>
                <td className="py-3 pr-4 text-gray-500">{u.email}</td>
                <td className="py-3 pr-4">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.role === "admin"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {u.role === "admin" ? "管理员" : "用户"}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                      u.membershipLevel > 0
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {TIER_NAMES[u.membershipLevel] || `等级${u.membershipLevel}`}
                  </span>
                </td>
                <td className="py-3 pr-4 tabular-nums">
                  {formatCurrency(u.totalSpent)}
                </td>
                <td className="py-3 text-gray-500">
                  {new Date(u.createdAt).toLocaleDateString("zh-CN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
