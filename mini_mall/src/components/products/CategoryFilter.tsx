"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface CategoryFilterProps {
  categories: Category[];
}

export default function CategoryFilter({ categories }: CategoryFilterProps) {
  const searchParams = useSearchParams();
  const active = searchParams.get("category") || "";
  const q = searchParams.get("q") || "";

  function buildHref(slug: string) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (slug) params.set("category", slug);
    return `/?${params.toString()}`;
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={buildHref("")}
        className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
          !active
            ? "bg-primary text-white"
            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
        }`}
      >
        全部
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={buildHref(cat.slug)}
          className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
            active === cat.slug
              ? "bg-primary text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          {cat.name}
        </Link>
      ))}
    </div>
  );
}
