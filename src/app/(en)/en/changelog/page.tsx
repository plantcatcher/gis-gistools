import type { Metadata } from "next";
import Link from "next/link";
import { changelogEn } from "@/lib/changelog.en";
import type { ChangelogEntry } from "@/lib/changelog";
import { alternatesFor, chrome, ogBase } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "The GIS Toolbox changelog: new features, improvements and fixes in every release — follow the evolution of the product.",
  alternates: alternatesFor("en", "/changelog/"),
  openGraph: {
    ...ogBase("en", "/changelog/"),
    title: `Changelog | ${chrome.en.siteName}`,
    description: "New features, improvements and fixes in every release.",
  },
};

const typeStyles: Record<ChangelogEntry["type"], { label: string; className: string }> = {
  release: { label: "Release", className: "bg-emerald-50 text-emerald-700" },
  feature: { label: "Feature", className: "bg-brand-50 text-brand-700" },
  fix: { label: "Fix", className: "bg-amber-50 text-amber-700" },
  improvement: { label: "Improvement", className: "bg-sky-50 text-sky-700" },
};

export default function EnChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/en/" className="transition hover:text-brand-600">Home</Link>
        <span>/</span>
        <span className="text-slate-700">Changelog</span>
      </nav>

      {/* Header */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Changelog</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          New features, improvements and fixes in every release of GIS Toolbox — follow the evolution of the product.
        </p>
      </header>

      {/* Timeline */}
      <div className="relative space-y-8 before:absolute before:left-[7px] before:top-2 before:h-full before:w-0.5 before:bg-slate-200">
        {changelogEn.map((entry) => {
          const style = typeStyles[entry.type];
          return (
            <div key={entry.version} className="relative pl-8">
              <span className="absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-brand-500 bg-white" />

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm font-bold text-slate-900">
                    v{entry.version}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${style.className}`}
                  >
                    {style.label}
                  </span>
                  <time className="text-xs text-slate-400">{entry.date}</time>
                </div>
                <h2 className="mt-2 font-semibold text-slate-900">{entry.title}</h2>
                <ul className="mt-3 space-y-1.5">
                  {entry.items.map((item, i) => (
                    <li
                      key={i}
                      className="flex gap-2 text-sm leading-relaxed text-slate-600"
                    >
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer hint */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
        <p className="text-sm text-slate-500">
          Curious about the technology behind the tools? Visit the{" "}
          <Link href="/en/blog/" className="font-medium text-brand-600 hover:text-brand-700">
            technical blog
          </Link>
        </p>
      </div>
    </div>
  );
}
