// 站点外壳：Header / Footer / 统计分析，按语言渲染。
// 中文站与英文站各自有根布局，共用这一个组件。

import Script from "next/script";
import type { ReactNode } from "react";
import { chrome, type Lang } from "@/lib/i18n";
import { siteConfig } from "@/lib/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export function SiteShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const c = chrome[lang];
  return (
    <>
      <Script id="baidu-analytics" strategy="afterInteractive">
        {`
          var _hmt = _hmt || [];
          (function() {
            var hm = document.createElement("script");
            hm.src = "https://hm.baidu.com/hm.js?${siteConfig.baiduAnalyticsId}";
            var s = document.getElementsByTagName("script")[0];
            s.parentNode.insertBefore(hm, s);
          })();
        `}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${siteConfig.googleAnalyticsId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${siteConfig.googleAnalyticsId}');
        `}
      </Script>
      <Header lang={lang} />
      <main className="container-page relative z-10 py-8">{children}</main>
      <Footer lang={lang} />
    </>
  );
}
