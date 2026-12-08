// 自动生成 sitemap.xml：工具、分类、博客均来自注册表，新增页面无需手动维护。
import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/site";
import { categoryLabels, getLiveTools } from "@/lib/tools";
import { blogPosts } from "@/lib/blog";
import { changelog } from "@/lib/changelog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // 站点最近一次更新日期（取更新日志最新一条）
  const siteUpdated = changelog.map((c) => c.date).sort().at(-1) ?? new Date().toISOString().slice(0, 10);
  const latestPost = blogPosts.map((p) => p.date).sort().at(-1) ?? siteUpdated;

  return [
    { url: absUrl("/"), lastModified: siteUpdated, changeFrequency: "weekly", priority: 1 },
    ...(Object.keys(categoryLabels) as string[]).map((cat) => ({
      url: absUrl(`/category/${cat}/`),
      lastModified: siteUpdated,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...getLiveTools().map((t) => ({
      url: absUrl(`/tools/${t.slug}/`),
      lastModified: siteUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: absUrl("/blog/"), lastModified: latestPost, changeFrequency: "weekly", priority: 0.7 },
    ...blogPosts.map((p) => ({
      url: absUrl(`/blog/${p.slug}/`),
      lastModified: p.date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: absUrl("/changelog/"), lastModified: siteUpdated, changeFrequency: "weekly", priority: 0.4 },
  ];
}
