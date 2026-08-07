import type { Metadata } from "next";
import Link from "next/link";
import { KmlToGeoJson } from "@/components/tools/KmlToGeoJson";

const title = "KML 转 GeoJSON";
const description =
  "免费在线 KML 转 GeoJSON 工具，上传或粘贴 KML 文件即可一键转换为标准 GeoJSON 格式，支持地图预览与下载。浏览器端转换，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "KML转GeoJSON",
    "kml to geojson",
    "KML转换",
    "KML在线转换",
    "KML解析",
    "谷歌地球转GeoJSON",
  ],
  alternates: { canonical: "/tools/kml-to-geojson/" },
  openGraph: {
    title: `${title} | GIS工具箱`,
    description,
    type: "website",
  },
};

const faqs = [
  {
    q: "什么是 KML？",
    a: "KML（Keyhole Markup Language）是一种基于 XML 的地理标记语言，最初由 Keyhole 公司开发，后被谷歌地球广泛使用，用于描述点、线、面、图像叠加等地理要素。KML 文件以 .kml 为扩展名，是 OGC 国际标准之一。",
  },
  {
    q: "KML 和 GeoJSON 有什么区别？",
    a: "KML 基于 XML，体积较大、可读性一般，但支持样式、网络链接、地面叠加等丰富特性，常用于谷歌地球；GeoJSON 基于 JSON，结构简洁、易于程序解析，是 Web 地图（如 Mapbox、Leaflet）的事实标准。本工具帮你把 KML 转为更通用的 GeoJSON。",
  },
  {
    q: "转换会丢失数据吗？",
    a: "几何图形（Point、LineString、Polygon 等）与基本属性（name、description 等）会被完整保留并转换。部分 KML 特有的样式、网络链接、地面叠加等高级特性在 GeoJSON 中没有直接对应，可能以属性形式保留或被忽略。",
  },
  {
    q: "支持 KMZ 吗？",
    a: "本工具当前仅支持未压缩的 .kml 文本文件。KMZ 是 KML 的 zip 压缩包，如需转换请先在本地解压得到 .kml 文件，再粘贴或上传到本工具。",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "首页", item: "/" },
    { "@type": "ListItem", position: 2, name: "格式转换", item: "/#convert" },
    { "@type": "ListItem", position: 3, name: title },
  ],
};

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* 面包屑 */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <Link href="/#convert" className="transition hover:text-brand-600">格式转换</Link>
        <span>/</span>
        <span className="text-slate-700">{title}</span>
      </nav>

      {/* 标题 */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      </header>

      {/* 工具主体 */}
      <div className="card">
        <KmlToGeoJson />
      </div>

      {/* 说明 */}
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>
          在「粘贴 KML」标签页直接粘贴 KML XML 文本，或在「上传文件」标签页选择
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.kml</code>
          文件，点击「转换为 GeoJSON」即可。转换完成后可在地图上预览结果，查看格式化后的 GeoJSON 文本，并一键复制或下载。
        </p>
        <p>
          所有解析与转换均使用
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">@tmcw/togeojson</code>
          在你的浏览器端完成，KML 数据不会上传到任何服务器，可放心处理敏感地理数据。
        </p>
      </section>

      {/* FAQ */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">常见问题</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-lg border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer list-none font-medium text-slate-800 marker:hidden">
                <span className="inline-flex items-center justify-between w-full">
                  {f.q}
                  <span className="ml-2 text-slate-400 transition group-open:rotate-180">⌄</span>
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
