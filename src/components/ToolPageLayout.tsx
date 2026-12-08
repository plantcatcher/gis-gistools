// 工具页统一布局：面包屑、标题、工具主体、使用说明、FAQ、相关教程/工具、结构化数据、广告位。
// 19 个工具页共用，新增 SEO 区块或广告位只需改这一处。

import Link from "next/link";
import type { ReactNode } from "react";
import { absUrl, siteConfig } from "@/lib/site";
import { categoryLabels, getRelatedTools, getTool } from "@/lib/tools";
import { blogPosts } from "@/lib/blog";
import { AdBanner, AdRails } from "@/components/ads/AdBanner";
import { AdNative } from "@/components/ads/AdNative";

export type Faq = { q: string; a: string };

type Props = {
  slug: string;
  title: string;
  description: string;
  faqs: Faq[];
  /** 「使用说明」正文 */
  guide: ReactNode;
  /** 地图编辑类工具需要更宽的版面 */
  wide?: boolean;
  children: ReactNode;
};

export function ToolPageLayout({ slug, title, description, faqs, guide, wide, children }: Props) {
  const tool = getTool(slug);
  const category = tool?.category ?? "coord";
  const categoryName = categoryLabels[category];
  const pageUrl = absUrl(`/tools/${slug}/`);
  const relatedTools = getRelatedTools(slug);
  const tutorials = blogPosts.filter((p) => p.toolSlug === slug);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: title,
      description,
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (Web Browser)",
      inLanguage: "zh-CN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
      publisher: { "@type": "Organization", name: siteConfig.copyright, url: siteConfig.links.planetgis.url },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "首页", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: categoryName, item: absUrl(`/category/${category}/`) },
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
        <nav className="flex items-center gap-1.5 text-sm text-slate-500" aria-label="面包屑">
          <Link href="/" className="transition hover:text-brand-600">首页</Link>
          <span>/</span>
          <Link href={`/category/${category}/`} className="transition hover:text-brand-600">{categoryName}</Link>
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
          <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
          {guide}
        </section>

        {/* 相关教程 */}
        {tutorials.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">相关教程</h2>
            <div className="space-y-2">
              {tutorials.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}/`}
                  className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-brand-300"
                >
                  <p className="text-sm font-medium text-slate-800">{p.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{p.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 广告位②：原生广告 */}
        <AdNative />

        {/* FAQ */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">常见问题</h2>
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
            <h2 className="text-lg font-semibold text-slate-900">相关工具</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {relatedTools.map((t) => (
                <Link
                  key={t.slug}
                  href={`/tools/${t.slug}/`}
                  className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-brand-300"
                >
                  <p className="text-sm font-medium text-slate-800">{t.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{t.description}</p>
                </Link>
              ))}
            </div>
            <p className="text-sm text-slate-500">
              查看全部
              <Link href={`/category/${category}/`} className="mx-1 text-brand-600 hover:text-brand-700">{categoryName}工具</Link>
              →
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
