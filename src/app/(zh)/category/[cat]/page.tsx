import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { absUrl, siteConfig } from "@/lib/site";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { categoryLabels, categoryMeta, getLiveTools, getTool, type ToolCategory } from "@/lib/tools";
import { blogPosts } from "@/lib/blog";
import { ToolCard } from "@/components/ToolCard";
import { toolCardData } from "@/lib/tools.i18n";
import { AdBanner } from "@/components/ads/AdBanner";

const categories = Object.keys(categoryLabels) as ToolCategory[];

export function generateStaticParams() {
  return categories.map((cat) => ({ cat }));
}

export function generateMetadata({ params }: { params: { cat: string } }): Metadata {
  const meta = categoryMeta[params.cat as ToolCategory];
  if (!meta) return {};
  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    alternates: alternatesFor("zh", `/category/${params.cat}/`),
    openGraph: { ...ogBase("zh", `/category/${params.cat}/`), title: `${meta.title} | ${siteConfig.name}`, description: meta.description },
  };
}

export default function CategoryPage({ params }: { params: { cat: string } }) {
  const cat = params.cat as ToolCategory;
  const meta = categoryMeta[cat];
  if (!meta) notFound();

  const list = getLiveTools().filter((t) => t.category === cat);
  const posts = blogPosts.filter((p) => p.toolSlug && getTool(p.toolSlug)?.category === cat);
  const others = categories.filter((c) => c !== cat);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: meta.title,
      description: meta.description,
      url: absUrl(`/category/${cat}/`),
      inLanguage: "zh-CN",
      mainEntity: {
        "@type": "ItemList",
        itemListElement: list.map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t.title,
          url: absUrl(`/tools/${t.slug}/`),
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "首页", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: categoryLabels[cat], item: absUrl(`/category/${cat}/`) },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="flex items-center gap-1.5 text-sm text-slate-500" aria-label="面包屑">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <span className="text-slate-700">{categoryLabels[cat]}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{meta.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">{meta.intro}</p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => (
          <ToolCard key={t.slug} tool={toolCardData(t, "zh")} />
        ))}
      </section>

      <AdBanner />

      {posts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">{categoryLabels[cat]}相关教程</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {posts.map((p) => (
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

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">其他分类</h2>
        <div className="flex flex-wrap gap-2">
          {others.map((c) => (
            <Link
              key={c}
              href={`/category/${c}/`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
            >
              {categoryMeta[c].title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
