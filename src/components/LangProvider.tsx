"use client";

// 语言上下文：客户端组件（工具交互界面、搜索、广告位）通过 useLang() 取当前语言，
// 服务端组件则直接接收 lang 参数（见各 layout / ToolPageLayout）。
import { createContext, useContext } from "react";
import type { Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>("zh");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}

/** 按语言取文案：const T = { zh: {...}, en: {...} }; const t = T[useLang()]; */
export function useT<T>(dict: Record<Lang, T>): T {
  return dict[useLang()];
}
