import type { Metadata } from "next";
import "@/app/(zh)/globals.css";
import { chrome, ogBase, SITE_URL } from "@/lib/i18n";
import { SiteShell } from "@/components/SiteShell";
import { LangProvider } from "@/components/LangProvider";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: chrome.en.siteTitle,
    template: `%s | ${chrome.en.siteName}`,
  },
  description: chrome.en.siteDescription,
  keywords: [
    "GIS tools",
    "coordinate converter",
    "WGS84 to GCJ02",
    "GeoJSON viewer",
    "Shapefile viewer",
    "KML to GeoJSON",
    "UTM converter",
    "buffer generator",
    "online GIS",
  ],
  alternates: {
    canonical: `${SITE_URL}/en/`,
    languages: { "zh-CN": `${SITE_URL}/`, en: `${SITE_URL}/en/`, "x-default": `${SITE_URL}/` },
  },
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
  openGraph: {
    ...ogBase("en", "/"),
    title: chrome.en.siteTitle,
    description: chrome.en.siteDescription,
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
  name: chrome.en.siteName,
  url: `${SITE_URL}/en/`,
  description: chrome.en.siteDescription,
  inLanguage: "en",
};

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="relative min-h-screen overflow-x-hidden">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LangProvider lang="en">
          <SiteShell lang="en">{children}</SiteShell>
        </LangProvider>
      </body>
    </html>
  );
}
