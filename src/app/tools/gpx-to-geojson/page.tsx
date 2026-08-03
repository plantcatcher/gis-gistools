import type { Metadata } from "next";
import Link from "next/link";
import { GpxToGeoJson } from "@/components/tools/GpxToGeoJson";

const title = "GPX 转 GeoJSON";
const description =
  "免费在线 GPX 转 GeoJSON 工具，将 GPX 轨迹文件转换为 GeoJSON LineString 格式，便于二次开发与地图可视化。浏览器端转换，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "GPX转GeoJSON",
    "gpx to geojson",
    "GPX转换",
    "GPX轨迹转换",
    "GPX解析",
    "GPX viewer",
  ],
  alternates: { canonical: "/tools/gpx-to-geojson/" },
  openGraph: {
    title: `${title} | GIS工具箱`,
    description,
    type: "website",
  },
};

const faqs = [
  {
    q: "什么是 GPX？",
    a: "GPX（GPS Exchange Format）是一种基于 XML 的开放标准格式，用于交换 GPS 数据。它常被运动手表、骑行记录仪、手机运动 App 等用来保存轨迹（trk）、路线（rte）和航点（wpt），文件扩展名为 .gpx。",
  },
  {
    q: "GPX 轨迹转换后是什么格式？",
    a: "GPX 中的轨迹（trk）与路线（rte）会被转换为 GeoJSON 的 LineString（多条轨迹则为 MultiLineString），航点（wpt）会被转换为 Point。每个要素会保留名称、高程、时间等原始属性，便于在 Mapbox、Leaflet 等地图库中直接加载。",
  },
  {
    q: "可以批量转换吗？",
    a: "本工具当前支持单文件 / 单段内容转换。如需批量处理多个 GPX 文件，建议逐个上传，或使用转换后下载的 GeoJSON 在本地脚本中合并为一个 FeatureCollection。",
  },
  {
    q: "数据会上传吗？",
    a: "不会。所有 GPX 解析与转换都使用 @tmcw/togeojson 在你的浏览器端完成，轨迹文件不会离开本机，适合处理个人运动记录等隐私数据。",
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
        <GpxToGeoJson />
      </div>

      {/* 说明 */}
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>
          在「粘贴 GPX」标签页直接粘贴 GPX XML 文本，或在「上传文件」标签页选择
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.gpx</code>
          文件，点击「转换为 GeoJSON」即可。转换完成后可在地图上预览轨迹，查看格式化后的 GeoJSON 文本，并一键复制或下载。
        </p>
        <p>
          所有解析与转换均使用
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">@tmcw/togeojson</code>
          在你的浏览器端完成，GPX 轨迹数据不会上传到任何服务器，可放心处理个人运动记录。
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
