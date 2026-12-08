"use client";

// Adsterra Banner 广告位
// - 每个尺寸对应 public/ads/banner-<size>.html 里的「官方原始广告代码」（不改写），
//   主站用 iframe 指向该同源页面：每个广告位有独立的 atOptions 全局变量，互不冲突，
//   广告脚本也在真实同源页面里运行（srcdoc 沙箱会被广告反作弊逻辑拒绝渲染）。
// - 进入视口附近才加载（懒加载），不拖慢首屏。
// - 预留固定高度，避免广告加载后页面跳动（CLS）。
// - key 未配置时：开发环境显示占位框，生产环境不渲染。

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/site";
import { useT } from "@/components/LangProvider";

const copy = { zh: { ad: "广告", slot: "广告位" }, en: { ad: "Advertisement", slot: "Ad slot" } };

type Size = "728x90" | "320x50" | "160x600";

const keyOf: Record<Size, string> = {
  "728x90": siteConfig.ads.banner728x90,
  "320x50": siteConfig.ads.banner320x50,
  "160x600": siteConfig.ads.banner160x600,
};

const isDev = process.env.NODE_ENV !== "production";

function dims(size: Size) {
  const [w, h] = size.split("x").map(Number);
  return { w, h };
}

/** 单一尺寸的 Banner */
export function AdBannerFixed({ size, className = "" }: { size: Size; className?: string }) {
  const t = useT(copy);
  const key = keyOf[size];
  const { w, h } = dims(size);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!key || !ref.current) return;
    const el = ref.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [key]);

  if (!key) {
    if (!isDev) return null;
    return (
      <div
        className={`flex items-center justify-center rounded border border-dashed border-amber-400 bg-amber-50 text-xs text-amber-600 ${className}`}
        style={{ width: w, height: h, maxWidth: "100%" }}
      >
        {t.slot} {size}
      </div>
    );
  }

  return (
    <div ref={ref} className={className} style={{ width: w, height: h, maxWidth: "100%" }}>
      {visible && (
        <iframe
          title={t.ad}
          src={`/ads/banner-${size}.html`}
          width={w}
          height={h}
          scrolling="no"
          style={{ border: 0, display: "block" }}
        />
      )}
    </div>
  );
}

/** 响应式横幅：桌面 728×90，手机 320×50（按屏宽只加载其中一个） */
export function AdBanner({ className = "" }: { className?: string }) {
  const t = useT(copy);
  const [wide, setWide] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setWide(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setWide(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const size: Size = wide ? "728x90" : "320x50";
  const hasKey = !!keyOf[size];
  if (!hasKey && !isDev) return null;

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <span className="mb-1 text-[10px] tracking-wider text-slate-400">{t.ad}</span>
      {/* 挂载前先按断点预留高度，避免跳动 */}
      {wide === null ? <div className="h-[50px] md:h-[90px]" /> : <AdBannerFixed key={size} size={size} />}
    </div>
  );
}

/** 宽屏两侧竖幅：放在 relative 容器内，贴在内容左右两侧并随滚动吸顶；<1440px 不显示也不加载 */
export function AdRails() {
  if (!siteConfig.ads.banner160x600 && !isDev) return null;
  return (
    <>
      <div className="pointer-events-none absolute right-full top-0 mr-6 hidden h-full min-[1440px]:block">
        <div className="pointer-events-auto sticky top-24">
          <AdBannerFixed size="160x600" />
        </div>
      </div>
      <div className="pointer-events-none absolute left-full top-0 ml-6 hidden h-full min-[1440px]:block">
        <div className="pointer-events-auto sticky top-24">
          <AdBannerFixed size="160x600" />
        </div>
      </div>
    </>
  );
}
