import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts } from "@/lib/blog";
import { siteConfig } from "@/lib/site";
import { alternatesFor, ogBase } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "技术博客",
  description:
    "GIS 工具箱技术博客，深入讲解坐标转换、几何计算、GeoJSON、Shapefile、KML、WKT 等地理空间技术的原理与实践。",
  alternates: alternatesFor("zh", "/blog/"),
  openGraph: {
    ...ogBase("zh", "/blog/"),
    title: `技术博客 | ${siteConfig.name}`,
    description:
      "深入讲解坐标转换、几何计算、GeoJSON、Shapefile、KML、WKT 等地理空间技术的原理与实践。",
  },
};

export default function BlogPage() {
  const posts = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* 面包屑 */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <span className="text-slate-700">博客</span>
      </nav>

      {/* 标题 */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">技术博客</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          深入讲解 GIS 工具背后的技术原理，涵盖坐标转换算法、几何计算、地理数据格式解析等主题。
        </p>
      </header>

      {/* 文章列表 */}
      <div className="space-y-4">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}/`}
            className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                {post.category}
              </span>
              <time className="text-xs text-slate-400">{post.date}</time>
            </div>
            <h2 className="mt-2.5 font-semibold text-slate-900 transition hover:text-brand-600">
              {post.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              {post.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500"
                >
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
