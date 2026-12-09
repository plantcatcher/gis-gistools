"use client";

// 首页工具搜索：按标题 / 描述 / 关键词即时匹配，回车或点击直达工具页。

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Tool } from "@/lib/tools";
import { useLang, useT } from "@/components/LangProvider";
import { pathPrefix } from "@/lib/i18n";

type Item = Pick<Tool, "slug" | "title" | "description" | "keywords" | "href">;

const copy = {
  zh: {
    aria: "搜索工具",
    placeholder: "搜索工具：坐标转换、KML、面积计算、UTM…",
    submit: "搜索",
    empty: "没有找到相关工具，换个关键词试试",
  },
  en: {
    aria: "Search tools",
    placeholder: "Search tools: coordinates, KML, area, UTM…",
    submit: "Search",
    empty: "No matching tools — try another keyword.",
  },
};

function norm(s: string) {
  return s.toLowerCase().replace(/[\s\-_/·、，,]+/g, "");
}

function score(item: Item, q: string): number {
  const title = norm(item.title);
  if (title.startsWith(q)) return 100;
  if (title.includes(q)) return 80;
  if (item.keywords.some((k) => norm(k).includes(q))) return 60;
  if (norm(item.description).includes(q)) return 40;
  return 0;
}

export function ToolSearch({ items }: { items: Item[] }) {
  const router = useRouter();
  const lang = useLang();
  const t = useT(copy);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = norm(query);
    if (!q) return [];
    return items
      .map((it) => ({ it, s: score(it, q) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 6)
      .map((r) => r.it);
  }, [items, query]);

  const go = (item: Item) => {
    setOpen(false);
    // 独立页面覆盖链接（如行政区划边界）同样加语言前缀
    router.push(item.href ? `${pathPrefix(lang)}${item.href}` : `${pathPrefix(lang)}/tools/${item.slug}/`);
  };

  return (
    <form
      role="search"
      className="relative mt-6 max-w-xl"
      onSubmit={(e) => {
        e.preventDefault();
        const hit = results[active] ?? results[0];
        if (hit) go(hit);
      }}
    >
      <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-white transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
        <input
          ref={inputRef}
          type="search"
          aria-label={t.aria}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          className="flex-1 bg-transparent px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
          placeholder={t.placeholder}
        />
        <button type="submit" className="bg-brand-600 px-5 text-sm font-medium text-white transition hover:bg-brand-500">
          {t.submit}
        </button>
      </div>

      {open && query.trim() && (
        <ul className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-slate-500">{t.empty}</li>
          ) : (
            results.map((r, i) => (
              <li key={r.slug}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(r)}
                  onMouseEnter={() => setActive(i)}
                  className={`block w-full px-4 py-2.5 text-left transition ${i === active ? "bg-brand-50" : ""}`}
                >
                  <span className="block text-sm font-medium text-slate-800">{r.title}</span>
                  <span className="block truncate text-xs text-slate-500">{r.description}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </form>
  );
}
