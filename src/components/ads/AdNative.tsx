"use client";

// Adsterra Native Banner：原生广告，样式会融入页面内容。
// 官方代码原样放在 public/ads/native.html，这里用 iframe 引入，进入视口附近才加载（懒加载）。
// iframe 是同源的，所以加载后测量广告实际高度并回填，避免原生广告被裁切或留白。

import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/site";
import { useT } from "@/components/LangProvider";

const copy = {
  zh: { ad: "广告", placeholder: "原生广告位（Native Banner）" },
  en: { ad: "Advertisement", placeholder: "Native ad slot" },
};

const isDev = process.env.NODE_ENV !== "production";
const MIN_H = 250;
const MAX_H = 600;

export function AdNative({ className = "" }: { className?: string }) {
  const t = useT(copy);
  const { nativeKey, nativeSrc } = siteConfig.ads;
  const hasAd = !!nativeKey && !!nativeSrc;
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [visible, setVisible] = useState(false);
  const [height, setHeight] = useState(250);

  useEffect(() => {
    if (!hasAd || !ref.current) return;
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
  }, [hasAd]);

  // 广告脚本渲染完成后，按内容实际高度调整 iframe（同源，可读 contentDocument）
  useEffect(() => {
    const frame = frameRef.current;
    if (!visible || !frame) return;
    let ro: ResizeObserver | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;

    const fit = (doc: Document) => {
      const h = Math.ceil(doc.body.getBoundingClientRect().height);
      if (h > MIN_H) setHeight(Math.min(MAX_H, h));
    };
    const start = () => {
      const doc = frame.contentDocument;
      if (!doc?.body) return;
      fit(doc);
      ro = new ResizeObserver(() => fit(doc));
      ro.observe(doc.body);
      // 脚本异步注入，轮询几次兜底
      let n = 0;
      timer = setInterval(() => {
        fit(doc);
        if (++n > 20 && timer) clearInterval(timer);
      }, 500);
    };

    try {
      start();
    } catch {
      /* 跨域时忽略，保持默认高度 */
    }
    // 同源 iframe 在加载完成后可能被文档替换，再测一次
    frame.addEventListener("load", start);
    return () => {
      frame.removeEventListener("load", start);
      ro?.disconnect();
      if (timer) clearInterval(timer);
    };
  }, [visible]);

  if (!hasAd) {
    if (!isDev) return null;
    return (
      <div className={className}>
        <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-amber-400 bg-amber-50 text-xs text-amber-600">
          {t.placeholder}
        </div>
      </div>
    );
  }

  return (
    <div className={className} ref={ref}>
      <span className="mb-1 block text-[10px] tracking-wider text-slate-400">{t.ad}</span>
      <div className="overflow-hidden rounded-lg" style={{ minHeight: MIN_H }}>
        {visible && (
          <iframe
            ref={frameRef}
            title={t.ad}
            src="/ads/native.html"
            width="100%"
            height={height}
            scrolling="no"
            style={{ border: 0, display: "block", width: "100%", height }}
          />
        )}
      </div>
    </div>
  );
}
