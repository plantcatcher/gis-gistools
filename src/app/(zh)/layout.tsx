import type { Metadata } from "next";
import "./globals.css";
import { chrome, ogBase } from "@/lib/i18n";
import { siteConfig } from "@/lib/site";
import { SiteShell } from "@/components/SiteShell";
import { LangProvider } from "@/components/LangProvider";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: chrome.zh.siteTitle,
    template: `%s | ${chrome.zh.siteName}`,
  },
  description: chrome.zh.siteDescription,
  keywords: [
    "GIS工具",
    "经纬度转换",
    "坐标转换",
    "WGS84",
    "GCJ02",
    "BD09",
    "火星坐标",
    "度分秒转换",
    "GeoJSON查看器",
    "Shapefile在线查看",
    "KML转GeoJSON",
    "GPX转GeoJSON",
  ],
  alternates: {
    canonical: siteConfig.url,
    languages: { "zh-CN": siteConfig.url, en: `${siteConfig.url}/en/`, "x-default": siteConfig.url },
  },
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
  openGraph: {
    ...ogBase("zh", "/"),
    title: chrome.zh.siteTitle,
    description: chrome.zh.siteDescription,
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: chrome.zh.siteName,
  url: siteConfig.url,
  description: chrome.zh.siteDescription,
  inLanguage: "zh-CN",
};

export default function ZhLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="relative min-h-screen overflow-x-hidden">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LangProvider lang="zh">
          <SiteShell lang="zh">{children}</SiteShell>
        </LangProvider>
      </body>
    </html>
  );
}
