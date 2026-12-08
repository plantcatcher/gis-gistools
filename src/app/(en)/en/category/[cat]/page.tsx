import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { alternatesFor, chrome, urlFor } from "@/lib/i18n";
import { categoryLabels, getLiveTools, type ToolCategory } from "@/lib/tools";
import { categoryLabel, categoryMetaEn, toolCardData, toolText } from "@/lib/tools.i18n";
import { ToolCard } from "@/components/ToolCard";
import { AdBanner } from "@/components/ads/AdBanner";

const categories = Object.keys(categoryLabels) as ToolCategory[];

export function generateStaticParams() {
  return categories.map((cat) => ({ cat }));
}

export function generateMetadata({ params }: { params: { cat: string } }): Metadata {
  const meta = categoryMetaEn[params.cat as ToolCategory];
  if (!meta) return {};
  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    alternates: alternatesFor("en", `/category/${params.cat}/`),
    openGraph: {
      title: `${meta.title} | ${chrome.en.siteName}`,
      description: meta.description,
      type: "website",
      locale: "en_US",
      url: urlFor("en", `/category/${params.cat}/`),
    },
  };
}

export default function EnCategoryPage({ params }: { params: { cat: string } }) {
  const cat = params.cat as ToolCategory;
  const meta = categoryMetaEn[cat];
  if (!meta) notFound();

  const name = categoryLabel(cat, "en");
  const list = getLiveTools().filter((t) => t.category === cat);
  const others = categories.filter((c) => c !== cat);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: meta.title,
      description: meta.description,
      url: urlFor("en", `/category/${cat}/`),
      inLanguage: "en",
      mainEntity: {
        "@type": "ItemList",
        itemListElement: list.map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: toolText(t, "en").title,
          url: urlFor("en", `/tools/${t.slug}/`),
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: urlFor("en", "/") },
        { "@type": "ListItem", position: 2, name, item: urlFor("en", `/category/${cat}/`) },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="flex items-center gap-1.5 text-sm text-slate-500" aria-label={chrome.en.breadcrumbAria}>
        <Link href="/en/" className="transition hover:text-brand-600">Home</Link>
        <span>/</span>
        <span className="text-slate-700">{name}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{meta.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">{meta.intro}</p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => (
          <ToolCard key={t.slug} tool={toolCardData(t, "en")} />
        ))}
      </section>

      <AdBanner />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Other categories</h2>
        <div className="flex flex-wrap gap-2">
          {others.map((c) => (
            <Link
              key={c}
              href={`/en/category/${c}/`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
            >
              {categoryMetaEn[c].title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
