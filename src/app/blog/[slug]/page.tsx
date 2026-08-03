import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts, getPost } from "@/lib/blog";
import { Markdown } from "@/components/Markdown";
import { siteConfig } from "@/lib/site";

// 静态导出：预生成所有文章页面
export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

// 为每篇文章生成 metadata
export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const post = getPost(params.slug);
  if (!post) {
    return { title: "文章未找到" };
  }
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: { canonical: `/blog/${post.slug}/` },
    openGraph: {
      title: `${post.title} | ${siteConfig.name}`,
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
    { "@type": "ListItem", position: 1, name: "首页", item: "/" },
    { "@type": "ListItem", position: 2, name: "博客", item: "/blog/" },
    { "@type": "ListItem", position: 3, name: title },
  ],
});

const articleJsonLd = (post: {
  title: string;
  description: string;
  date: string;
  tags: string[];
}) => ({
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: post.title,
  description: post.description,
  datePublished: post.date,
  dateModified: post.date,
  author: { "@type": "Organization", name: siteConfig.name },
  publisher: {
    "@type": "Organization",
    name: siteConfig.copyright,
    url: siteConfig.links.planetgis.url,
  },
  keywords: post.tags.join(", "),
});

export default function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = getPost(params.slug);
  if (!post) {
    return (
      <div className="mx-auto max-w-3xl py-20 text-center">
        <p className="text-slate-500">文章未找到</p>
        <Link href="/blog/" className="mt-4 inline-block text-brand-600">
          返回博客列表
        </Link>
      </div>
    );
  }

  // 相关文章（同分类的其他文章）
  const related = blogPosts
    .filter((p) => p.slug !== post.slug && p.category === post.category)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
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

      {/* 面包屑 */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <Link href="/blog/" className="transition hover:text-brand-600">博客</Link>
        <span>/</span>
        <span className="text-slate-700">{post.category}</span>
      </nav>

      {/* 文章头部 */}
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

      {/* 文章正文 */}
      <article className="card">
        <Markdown content={post.content} />
      </article>

      {/* 关联工具 */}
      {post.toolSlug && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 p-5">
          <p className="text-sm font-medium text-brand-700">本文涉及的工具</p>
          <Link
            href={`/tools/${post.toolSlug}/`}
            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            打开工具 →
          </Link>
        </div>
      )}

      {/* 相关文章 */}
      {related.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">相关文章</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/blog/${r.slug}/`}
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
  );
}
