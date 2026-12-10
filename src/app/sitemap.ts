// 自动生成 sitemap.xml：工具、分类、博客均来自注册表，新增页面无需手动维护。
// 中英文页面都列入；博客与更新日志仅中文。
import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/site";
import { urlFor } from "@/lib/i18n";
import { categoryLabels, getLiveTools } from "@/lib/tools";
import { blogPosts } from "@/lib/blog";
import { blogPostsEn } from "@/lib/blog.en";
import { changelog } from "@/lib/changelog";
import { boundaryNodes } from "@/lib/boundaries-data";
import { osmCategories, osmLandingAdcodes } from "@/lib/osm-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // 站点最近一次更新日期（取更新日志最新一条）
  const siteUpdated = changelog.map((c) => c.date).sort().at(-1) ?? new Date().toISOString().slice(0, 10);
  const latestPost = blogPosts.map((p) => p.date).sort().at(-1) ?? siteUpdated;
  const cats = Object.keys(categoryLabels) as string[];
  const liveTools = getLiveTools();

  const en = (path: string) => urlFor("en", path);
  // 每条中/英文 URL 都声明对应语言版本，便于搜索引擎建立双语对应关系
  const langAlt = (path: string) => ({
    languages: { "zh-CN": urlFor("zh", path), en: urlFor("en", path) },
  });

  return [
    { url: absUrl("/"), lastModified: siteUpdated, changeFrequency: "weekly", priority: 1, alternates: langAlt("/") },
    ...cats.map((cat) => ({
      url: absUrl(`/category/${cat}/`),
      lastModified: siteUpdated,
      changeFrequency: "weekly" as const,
      priority: 0.9,
      alternates: langAlt(`/category/${cat}/`),
    })),
    ...liveTools
      .filter((t) => !t.href)
      .map((t) => ({
        url: absUrl(`/tools/${t.slug}/`),
        lastModified: siteUpdated,
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: langAlt(`/tools/${t.slug}/`),
      })),
    { url: absUrl("/blog/"), lastModified: latestPost, changeFrequency: "weekly", priority: 0.7 },
    ...blogPosts.map((p) => ({
      url: absUrl(`/blog/${p.slug}/`),
      lastModified: p.date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: absUrl("/changelog/"), lastModified: siteUpdated, changeFrequency: "weekly", priority: 0.4 },
    // 行政区划边界：索引页 + 全部区划页（长尾流量入口）
    { url: absUrl("/boundaries/"), lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.8 },
    ...boundaryNodes.map((n) => ({
      url: absUrl(`/boundaries/${n.a}/`),
      lastModified: siteUpdated,
      changeFrequency: "yearly" as const,
      priority: n.l === "province" ? 0.7 : n.l === "city" ? 0.6 : 0.5,
    })),
    // OSM 数据下载：索引页 + 类别页 + 类别×区域落地页
    { url: absUrl("/osm-data/"), lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.8, alternates: langAlt("/osm-data/") },
    ...osmCategories.map((c) => ({
      url: absUrl(`/osm-data/${c.slug}/`),
      lastModified: siteUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.75,
      alternates: langAlt(`/osm-data/${c.slug}/`),
    })),
    ...osmCategories.flatMap((c) =>
      osmLandingAdcodes().map((a) => ({
        url: absUrl(`/osm-data/${c.slug}/${a}/`),
        lastModified: siteUpdated,
        changeFrequency: "monthly" as const,
        priority: 0.6,
        alternates: langAlt(`/osm-data/${c.slug}/${a}/`),
      }))
    ),

    // English
    { url: en("/"), lastModified: siteUpdated, changeFrequency: "weekly", priority: 0.95, alternates: langAlt("/") },
    ...cats.map((cat) => ({
      url: en(`/category/${cat}/`),
      lastModified: siteUpdated,
      changeFrequency: "weekly" as const,
      priority: 0.85,
      alternates: langAlt(`/category/${cat}/`),
    })),
    ...liveTools
      .filter((t) => !t.href)
      .map((t) => ({
        url: en(`/tools/${t.slug}/`),
        lastModified: siteUpdated,
        changeFrequency: "monthly" as const,
        priority: 0.75,
        alternates: langAlt(`/tools/${t.slug}/`),
      })),
    // English boundaries：索引页 + 全部区划页（与中文一一对应）
    { url: en("/boundaries/"), lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.75, alternates: langAlt("/boundaries/") },
    ...boundaryNodes.map((n) => ({
      url: en(`/boundaries/${n.a}/`),
      lastModified: siteUpdated,
      changeFrequency: "yearly" as const,
      priority: n.l === "province" ? 0.65 : n.l === "city" ? 0.55 : 0.45,
      alternates: langAlt(`/boundaries/${n.a}/`),
    })),
    // English blog 与 changelog（与中文一一对应）
    { url: en("/blog/"), lastModified: latestPost, changeFrequency: "weekly", priority: 0.65, alternates: langAlt("/blog/") },
    ...blogPostsEn.map((p) => ({
      url: en(`/blog/${p.slug}/`),
      lastModified: p.date,
      changeFrequency: "monthly" as const,
      priority: 0.55,
      alternates: langAlt(`/blog/${p.slug}/`),
    })),
    { url: en("/changelog/"), lastModified: siteUpdated, changeFrequency: "weekly", priority: 0.35, alternates: langAlt("/changelog/") },
    // English OSM data pages
    { url: en("/osm-data/"), lastModified: siteUpdated, changeFrequency: "monthly", priority: 0.75, alternates: langAlt("/osm-data/") },
    ...osmCategories.map((c) => ({
      url: en(`/osm-data/${c.slug}/`),
      lastModified: siteUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: langAlt(`/osm-data/${c.slug}/`),
    })),
    ...osmCategories.flatMap((c) =>
      osmLandingAdcodes().map((a) => ({
        url: en(`/osm-data/${c.slug}/${a}/`),
        lastModified: siteUpdated,
        changeFrequency: "monthly" as const,
        priority: 0.55,
        alternates: langAlt(`/osm-data/${c.slug}/${a}/`),
      }))
    ),
  ];
}
