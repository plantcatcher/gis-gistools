import type { Metadata } from "next";
import Link from "next/link";
import { blogPostsEn } from "@/lib/blog.en";
import { alternatesFor, chrome, ogBase } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "GIS Technical Blog",
  description:
    "The GIS Toolbox technical blog: in-depth articles on coordinate conversion, geometry calculation, GeoJSON, Shapefile, KML, WKT and other geospatial technologies.",
  alternates: alternatesFor("en", "/blog/"),
  openGraph: {
    ...ogBase("en", "/blog/"),
    title: `GIS Technical Blog | ${chrome.en.siteName}`,
    description:
      "In-depth articles on coordinate conversion, geometry calculation, GeoJSON, Shapefile, KML, WKT and other geospatial technologies.",
  },
};

export default function EnBlogPage() {
  const posts = [...blogPostsEn].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/en/" className="transition hover:text-brand-600">Home</Link>
        <span>/</span>
        <span className="text-slate-700">Blog</span>
      </nav>

      {/* Header */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">GIS Technical Blog</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          In-depth articles on the technology behind the tools: coordinate conversion algorithms, geometry
          calculation, geospatial data formats and more.
        </p>
      </header>

      {/* Post list */}
      <div className="space-y-4">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/en/blog/${post.slug}/`}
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
