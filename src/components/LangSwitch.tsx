"use client";

// 语言切换：保留当前页面路径，只换语言前缀。
// /tools/kml-to-geojson/  ⇄  /en/tools/kml-to-geojson/

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";

/** 只有中文的栏目（博客、更新日志、行政区划边界）：英文站没有对应页面，切换到英文首页 */
const ZH_ONLY = ["/blog", "/changelog", "/boundaries"];

export function LangSwitch({ lang }: { lang: Lang }) {
  const pathname = usePathname() || "/";
  const zhOnly = ZH_ONLY.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const target =
    lang === "en"
      ? pathname.replace(/^\/en/, "") || "/"
      : zhOnly
        ? "/en/"
        : `/en${pathname === "/" ? "/" : pathname}`;
  const label = lang === "en" ? "中文" : "English";

  return (
    <Link
      href={target}
      hrefLang={lang === "en" ? "zh-CN" : "en"}
      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
      title={lang === "en" ? "Switch to Chinese" : "Switch to English"}
    >
      {label}
    </Link>
  );
}
