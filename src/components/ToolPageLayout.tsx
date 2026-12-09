// 工具页统一布局：面包屑、标题、工具主体、使用说明、FAQ、相关教程/工具、结构化数据、广告位。
// 中英文 19 个工具页共用，新增 SEO 区块或广告位只需改这一处。

import Link from "next/link";
import type { ReactNode } from "react";
import { alternatesFor, chrome, layoutCopy, pathPrefix, urlFor, type Lang } from "@/lib/i18n";
import { siteConfig } from "@/lib/site";
import { getRelatedTools, getTool } from "@/lib/tools";
import { categoryLabel, toolText } from "@/lib/tools.i18n";
import { blogPosts } from "@/lib/blog";
import { blogPostsEn } from "@/lib/blog.en";
import { AdBanner, AdRails } from "@/components/ads/AdBanner";
import { AdNative } from "@/components/ads/AdNative";

export type Faq = { q: string; a: string };

type Props = {
  slug: string;
  lang: Lang;
  title: string;
  description: string;
  faqs: Faq[];
  /** 「使用说明」正文 */
  guide: ReactNode;
  /** 地图编辑类工具需要更宽的版面 */
  wide?: boolean;
  children: ReactNode;
};

/** 使用说明段落：支持 `code` 行内代码与 **加粗** */
export function GuideParagraph({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <p>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code key={i} className="rounded bg-slate-100 px-1 py-0.5 text-xs">
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-slate-800">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </p>
  );
}

export function ToolPageLayout({ slug, lang, title, description, faqs, guide, wide, children }: Props) {
  const tool = getTool(slug);
  const category = tool?.category ?? "coord";
  const categoryName = categoryLabel(category, lang);
  const copy = layoutCopy[lang];
  const c = chrome[lang];
  const p = pathPrefix(lang);
  const path = `/tools/${slug}/`;
  const pageUrl = urlFor(lang, path);
  const relatedTools = getRelatedTools(slug);
  const tutorials = (lang === "en" ? blogPostsEn : blogPosts).filter((post) => post.toolSlug === slug);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: title,
      description,
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (Web Browser)",
      inLanguage: lang === "en" ? "en" : "zh-CN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: lang === "en" ? "USD" : "CNY" },
      publisher: {
        "@type": "Organization",
        name: lang === "en" ? siteConfig.links.planetgis.nameEn : siteConfig.copyright,
        url: siteConfig.links.planetgis.url,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: copy.home, item: urlFor(lang, "/") },
        { "@type": "ListItem", position: 2, name: categoryName, item: urlFor(lang, `/category/${category}/`) },
        { "@type": "ListItem", position: 3, name: title, item: pageUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <div className={`relative mx-auto ${wide ? "max-w-5xl" : "max-w-4xl"}`}>
      <AdRails />
      <div className="space-y-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* 面包屑 */}
        <nav className="flex items-center gap-1.5 text-sm text-slate-500" aria-label={c.breadcrumbAria}>
          <Link href={`${p}/`} className="transition hover:text-brand-600">{copy.home}</Link>
          <span>/</span>
          <Link href={`${p}/category/${category}/`} className="transition hover:text-brand-600">{categoryName}</Link>
          <span>/</span>
          <span className="text-slate-700">{title}</span>
        </nav>

        {/* 标题 */}
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
        </header>

        {/* 工具主体 */}
        <div className="card">{children}</div>

        {/* 广告位①：结果区下方横幅 */}
        <AdBanner />

        {/* 使用说明 */}
        <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
          <h2 className="text-lg font-semibold text-slate-900">{copy.guide}</h2>
          {guide}
        </section>

        {/* 相关教程（中英文博客均已覆盖） */}
        {tutorials.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">{copy.tutorials}</h2>
            <div className="space-y-2">
              {tutorials.map((post) => (
                <Link
                  key={post.slug}
                  href={`${p}/blog/${post.slug}/`}
                  className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-brand-300"
                >
                  <p className="text-sm font-medium text-slate-800">{post.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{post.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 广告位②：原生广告 */}
        <AdNative />

        {/* FAQ */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">{copy.faq}</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-lg border border-slate-200 bg-white p-4">
                <summary className="cursor-pointer list-none font-medium text-slate-800 marker:hidden">
                  <span className="inline-flex w-full items-center justify-between">
                    {f.q}
                    <span className="ml-2 text-slate-400 transition group-open:rotate-180">⌄</span>
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 相关工具 */}
        {relatedTools.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">{copy.related}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {relatedTools.map((t) => {
                const text = toolText(t, lang);
                return (
                  <Link
                    key={t.slug}
                    href={t.href ? `${p}${t.href}` : `${p}/tools/${t.slug}/`}
                    className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-brand-300"
                  >
                    <p className="text-sm font-medium text-slate-800">{text.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{text.description}</p>
                  </Link>
                );
              })}
            </div>
            <p className="text-sm text-slate-500">
              {copy.viewAllPrefix}
              <Link href={`${p}/category/${category}/`} className="mx-1 text-brand-600 hover:text-brand-700">
                {lang === "en" ? categoryName.toLowerCase() : `${categoryName}${copy.viewAllSuffix}`}
              </Link>
              →
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

// 供页面 metadata 使用
export { alternatesFor };
