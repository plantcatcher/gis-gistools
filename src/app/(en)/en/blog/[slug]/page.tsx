import type { Metadata } from "next";
import Link from "next/link";
import { blogPostsEn, getPostEn } from "@/lib/blog.en";
import { Markdown } from "@/components/Markdown";
import { siteConfig } from "@/lib/site";
import { alternatesFor, chrome, ogBase, urlFor } from "@/lib/i18n";
import { getTool } from "@/lib/tools";
import { toolText } from "@/lib/tools.i18n";
import { AdBanner, AdRails } from "@/components/ads/AdBanner";

// 静态导出：预生成所有英文文章页面
export function generateStaticParams() {
  return blogPostsEn.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const post = getPostEn(params.slug);
  if (!post) {
    return { title: "Article not found" };
  }
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: alternatesFor("en", `/blog/${post.slug}/`),
    openGraph: {
      ...ogBase("en", `/blog/${post.slug}/`),
      title: `${post.title} | ${chrome.en.siteName}`,
      description: post.description,
      type: "article",
      publishedTime: post.date,
    },
  };
}

const breadcrumbJsonLd = (slug: string, title: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: urlFor("en", "/") },
    { "@type": "ListItem", position: 2, name: "Blog", item: urlFor("en", "/blog/") },
    { "@type": "ListItem", position: 3, name: title, item: urlFor("en", `/blog/${slug}/`) },
  ],
});

const articleJsonLd = (post: {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
}) => ({
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: post.title,
  mainEntityOfPage: urlFor("en", `/blog/${post.slug}/`),
  inLanguage: "en",
  description: post.description,
  datePublished: post.date,
  dateModified: post.date,
  author: { "@type": "Organization", name: chrome.en.siteName },
  publisher: {
    "@type": "Organization",
    name: siteConfig.copyright,
    url: siteConfig.links.planetgis.url,
  },
  keywords: post.tags.join(", "),
});

export default function EnBlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = getPostEn(params.slug);
  if (!post) {
    return (
      <div className="mx-auto max-w-3xl py-20 text-center">
        <p className="text-slate-500">Article not found</p>
        <Link href="/en/blog/" className="mt-4 inline-block text-brand-600">
          Back to the blog
        </Link>
      </div>
    );
  }

  const tool = post.toolSlug ? getTool(post.toolSlug) : undefined;
  const toolTextEn = tool ? toolText(tool, "en") : undefined;
  const [contentHead, contentTail] = splitForAd(post.content);

  // 相关文章（同分类的其他文章）
  const related = blogPostsEn
    .filter((p) => p.slug !== post.slug && p.category === post.category)
    .slice(0, 3);

  return (
    <div className="relative mx-auto max-w-3xl">
      <AdRails />
      <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(post.slug, post.title)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(post)) }}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/en/" className="transition hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link href="/en/blog/" className="transition hover:text-brand-600">Blog</Link>
        <span>/</span>
        <span className="text-slate-700">{post.category}</span>
      </nav>

      {/* Article header */}
      <header className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
            {post.category}
          </span>
          <time className="text-xs text-slate-400">{post.date}</time>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {post.title}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">{post.description}</p>
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      {/* Article body */}
      <article className="card space-y-6">
        <Markdown content={contentHead} />
        {contentTail && (
          <>
            <AdBanner />
            <Markdown content={contentTail} />
          </>
        )}
      </article>

      {/* Related tool */}
      {tool && toolTextEn && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 p-5">
          <p className="text-sm font-medium text-brand-700">Tool covered in this article</p>
          <Link
            href={`/en/tools/${tool.slug}/`}
            className="mt-2 inline-flex items-center gap-1 text-base font-semibold text-brand-700 hover:text-brand-600"
          >
            {toolTextEn.title} →
          </Link>
          <p className="mt-1 text-sm text-slate-600">{toolTextEn.description}</p>
        </div>
      )}

      <AdBanner />

      {/* Related articles */}
      {related.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Related articles</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/en/blog/${r.slug}/`}
                className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-brand-300"
              >
                <p className="text-sm font-medium text-slate-800">{r.title}</p>
                <p className="mt-1 text-xs text-slate-400">{r.date}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      </div>
    </div>
  );
}

/** 在约 1/3 篇幅处的二/三级标题前切开正文，用于插入文中广告；跳过代码块，找不到合适位置则不切 */
function splitForAd(md: string): [string, string] {
  const target = md.length / 3;
  let best = -1;
  let offset = 0;
  let inFence = false;
  for (const line of md.split("\n")) {
    if (line.trimStart().startsWith("```")) inFence = !inFence;
    else if (!inFence && /^#{2,3} /.test(line) && offset > md.length * 0.2) {
      if (best === -1 || Math.abs(offset - target) < Math.abs(best - target)) best = offset;
    }
    offset += line.length + 1;
  }
  if (best === -1 || best > md.length * 0.7) return [md, ""];
  return [md.slice(0, best), md.slice(best)];
}
