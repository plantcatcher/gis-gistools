import Link from "next/link";
import { chrome, pathPrefix, type Lang } from "@/lib/i18n";
import { LangSwitch } from "@/components/LangSwitch";

export function Header({ lang }: { lang: Lang }) {
  const c = chrome[lang];
  const p = pathPrefix(lang);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="container-page flex h-14 items-center justify-between">
        <Link href={`${p}/`} className="group flex items-center gap-2.5">
          {/* 地球 Logo */}
          <span className="relative grid h-8 w-8 place-items-center">
            <svg viewBox="0 0 32 32" className="h-8 w-8">
              <defs>
                <radialGradient id="globe-grad" cx="35%" cy="35%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="60%" stopColor="#0891b2" />
                  <stop offset="100%" stopColor="#164e63" />
                </radialGradient>
              </defs>
              <circle cx="16" cy="16" r="13" fill="url(#globe-grad)" />
              <ellipse cx="16" cy="16" rx="13" ry="6" fill="none" stroke="#22d3ee" strokeWidth="0.6" opacity="0.5" />
              <ellipse cx="16" cy="16" rx="6" ry="13" fill="none" stroke="#22d3ee" strokeWidth="0.6" opacity="0.4" />
              <line x1="3" y1="16" x2="29" y2="16" stroke="#22d3ee" strokeWidth="0.5" opacity="0.4" />
              <line x1="6" y1="10" x2="26" y2="10" stroke="#22d3ee" strokeWidth="0.4" opacity="0.3" />
              <line x1="6" y1="22" x2="26" y2="22" stroke="#22d3ee" strokeWidth="0.4" opacity="0.3" />
              <circle cx="12" cy="12" r="3" fill="#67e8f9" opacity="0.3" />
            </svg>
          </span>
          <span className="font-semibold text-slate-900 transition group-hover:text-brand-600">{c.siteName}</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-slate-600 sm:gap-6">
          <div className="hidden items-center gap-6 sm:flex">
            <Link href={`${p}/category/coord/`} className="transition hover:text-brand-600">{c.nav.coord}</Link>
            <Link href={`${p}/category/calc/`} className="transition hover:text-brand-600">{c.nav.calc}</Link>
            <Link href={`${p}/category/viewer/`} className="transition hover:text-brand-600">{c.nav.viewer}</Link>
            <Link href={`${p}/category/convert/`} className="transition hover:text-brand-600">{c.nav.convert}</Link>
            {/* 博客与更新日志只有中文内容，英文站不展示入口 */}
            {lang === "zh" && (
              <>
                <Link href="/boundaries/" className="transition hover:text-brand-600">{c.nav.boundaries}</Link>
                <Link href="/blog/" className="transition hover:text-brand-600">{c.nav.blog}</Link>
                <Link href="/changelog/" className="transition hover:text-brand-600">{c.nav.changelog}</Link>
              </>
            )}
          </div>
          {/* 语言切换：保留当前页面 */}
          <LangSwitch lang={lang} />
        </nav>
      </div>
    </header>
  );
}
