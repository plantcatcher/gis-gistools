"use client";

import Link from "next/link";
import type { ToolCategory } from "@/lib/tools";
import { categoryLabel, type ToolCardData } from "@/lib/tools.i18n";
import { pathPrefix } from "@/lib/i18n";
import { useLang } from "@/components/LangProvider";

const copy = { zh: { open: "打开工具", soon: "即将上线" }, en: { open: "Open tool", soon: "Coming soon" } };

const categoryConfig: Record<ToolCategory, { color: string; bg: string; border: string; icon: string }> = {
  coord: {
    color: "text-cyan-300",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
    icon: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
  },
  calc: {
    color: "text-emerald-300",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    icon: "M9 7h6m0 10V9a2 2 0 00-2-2H7a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2z",
  },
  viewer: {
    color: "text-amber-300",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
  },
  convert: {
    color: "text-sky-300",
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
    icon: "M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4",
  },
  download: {
    color: "text-violet-300",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
    icon: "M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2",
  },
};

export function ToolCard({ tool }: { tool: ToolCardData }) {
  const lang = useLang();
  const live = tool.live;
  // 独立页面覆盖链接（如行政区划边界）同样加语言前缀：英文站应落到 /en/boundaries/
  const href = live ? (tool.href ? `${pathPrefix(lang)}${tool.href}` : `${pathPrefix(lang)}/tools/${tool.slug}/`) : undefined;
  const config = categoryConfig[tool.category];

  const inner = (
    <div className="card-tech group relative h-full p-5 transition duration-300 hover:border-cyan-400/40 hover:shadow-[0_0_30px_rgba(34,211,238,0.08)]">
      {/* 悬停辉光层 */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative flex items-center justify-between">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.bg} ${config.color} ${config.border}`}>
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={config.icon} />
          </svg>
          {categoryLabel(tool.category, lang)}
        </span>
        {!live && <span className="font-mono text-xs text-slate-500">{copy[lang].soon}</span>}
      </div>
      <h3 className="relative mt-3 font-semibold text-slate-100 transition group-hover:text-cyan-300">
        {tool.title}
      </h3>
      <p className="relative mt-1.5 text-sm leading-relaxed text-slate-400">{tool.description}</p>
      {live && (
        <span className="relative mt-4 inline-flex items-center gap-1 font-mono text-sm text-cyan-400">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-cyan-400 animate-glow-pulse" />
          {copy[lang].open}
          <svg className="h-4 w-4 transition group-hover:translate-x-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
          </svg>
        </span>
      )}
    </div>
  );

  if (!live) {
    return <div className="h-full opacity-60">{inner}</div>;
  }
  return (
    <Link href={href!} className="block h-full">
      {inner}
    </Link>
  );
}
