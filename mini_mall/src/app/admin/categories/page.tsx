"use client";

import { useState, useEffect, useCallback } from "react";

type CategoryWithCount = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  _count: { products: number };
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/categories");
    if (!res.ok) {
      setError("加载失败");
      setLoading(false);
      return;
    }
    const data = await res.json();
    setCategories(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  async function handleCreate() {
    if (!newName.trim()) return;
    setSaving(true);
    setError("");

    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "创建失败");
      setSaving(false);
      return;
    }

    setNewName("");
    setSaving(false);
    fetchCategories();
  }

  async function handleUpdate(id: string) {
    if (!editName.trim()) return;
    setSaving(true);
    setError("");

    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "更新失败");
      setSaving(false);
      return;
    }

    setEditingId(null);
    setSaving(false);
    fetchCategories();
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`确定要删除分类"${name}"吗？`)) return;

    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "删除失败");
      return;
    }

    fetchCategories();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">加载中...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-bold">分类管理</h2>
      <p className="mt-1 text-sm text-gray-500">
        管理商品分类，共 {categories.length} 个分类
      </p>

      {error && (
        <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
          <button
            className="ml-2 underline"
            onClick={() => setError("")}
          >
            关闭
          </button>
        </div>
      )}

      {/* 新建表单 */}
      <div className="mt-6 flex items-center gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="输入新分类名称"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
        />
        <button
          onClick={handleCreate}
          disabled={saving || !newName.trim()}
          className="rounded-md bg-primary px-4 py-2 text-sm text-white hover:bg-primary-dark disabled:opacity-50"
        >
          新增
        </button>
      </div>

      {/* 分类表格 */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-2 pr-4 font-medium text-gray-600">分类名称</th>
              <th className="py-2 pr-4 font-medium text-gray-600">标识</th>
              <th className="py-2 pr-4 font-medium text-gray-600">商品数</th>
              <th className="py-2 font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} className="border-b border-gray-100">
                <td className="py-3 pr-4">
                  {editingId === cat.id ? (
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-primary focus:outline-none"
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleUpdate(cat.id)
                      }
                    />
                  ) : (
                    <span className="font-medium">{cat.name}</span>
                  )}
                </td>
                <td className="py-3 pr-4 text-gray-500">{cat.slug}</td>
                <td className="py-3 pr-4 text-gray-500">
                  {cat._count.products}
                </td>
                <td className="py-3">
                  {editingId === cat.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdate(cat.id)}
                        disabled={saving}
                        className="text-sm text-green-600 hover:underline"
                      >
                        保存
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-sm text-gray-500 hover:underline"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditName(cat.name);
                        }}
                        className="text-sm text-primary hover:underline"
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id, cat.name)}
                        className="text-sm text-red-500 hover:underline"
                      >
                        删除
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-400">
                  暂无分类，请新建
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
