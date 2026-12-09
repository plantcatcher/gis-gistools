import type { Metadata } from "next";
import Link from "next/link";
import { changelog, type ChangelogEntry } from "@/lib/changelog";
import { siteConfig } from "@/lib/site";
import { alternatesFor, ogBase } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "更新日志",
  description:
    "GIS 工具箱更新日志，记录每次版本更新的新功能、改进与修复，追踪产品演进历程。",
  alternates: alternatesFor("zh", "/changelog/"),
  openGraph: {
    ...ogBase("zh", "/changelog/"),
    title: `更新日志 | ${siteConfig.name}`,
    description:
      "记录每次版本更新的新功能、改进与修复，追踪产品演进历程。",
  },
};

const typeStyles: Record<ChangelogEntry["type"], { label: string; className: string }> = {
  release: { label: "发布", className: "bg-emerald-50 text-emerald-700" },
  feature: { label: "新功能", className: "bg-brand-50 text-brand-700" },
  fix: { label: "修复", className: "bg-amber-50 text-amber-700" },
  improvement: { label: "优化", className: "bg-sky-50 text-sky-700" },
};

export default function ChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* 面包屑 */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <span className="text-slate-700">更新日志</span>
      </nav>

      {/* 标题 */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">更新日志</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          记录 GIS 工具箱每次版本更新的新功能、改进与修复，追踪产品演进历程。
        </p>
      </header>

      {/* 时间线 */}
      <div className="relative space-y-8 before:absolute before:left-[7px] before:top-2 before:h-full before:w-0.5 before:bg-slate-200">
        {changelog.map((entry) => {
          const style = typeStyles[entry.type];
          return (
            <div key={entry.version} className="relative pl-8">
              {/* 时间线圆点 */}
              <span className="absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-brand-500 bg-white" />

              {/* 版本卡片 */}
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

      {/* 底部提示 */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
        <p className="text-sm text-slate-500">
          想了解更多工具背后的技术原理？请访问{" "}
          <Link href="/blog/" className="font-medium text-brand-600 hover:text-brand-700">
            技术博客
          </Link>
        </p>
      </div>
    </div>
  );
}
