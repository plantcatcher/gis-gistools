import type { Metadata } from "next";
import Link from "next/link";
import { ShapefileViewer } from "@/components/tools/ShapefileViewer";

const title = "Shapefile 在线查看";
const description =
  "免费在线 Shapefile 查看器，上传 .shp 或 .zip 文件即可在地图上可视化，支持属性表查看与导出为 GeoJSON。浏览器端解析，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Shapefile查看",
    "shp在线查看",
    "shapefile viewer",
    "shp转geojson",
    "shapefile转geojson",
    "shp解析",
  ],
  alternates: { canonical: "/tools/shapefile-viewer/" },
  openGraph: {
    title: `${title} | GIS工具箱`,
    description,
    type: "website",
  },
};

const faqs = [
  {
    q: "Shapefile 需要哪些文件？",
    a: "一个完整的 Shapefile 至少需要 .shp（几何数据）和 .dbf（属性数据），建议同时包含 .shx（空间索引）与 .prj（投影信息）。为方便上传，建议将所有相关文件打包成 .zip 后上传，本工具会自动识别并解析。",
  },
  {
    q: "支持多大的文件？",
    a: "由于全部在浏览器端解析，建议单文件不超过 50MB。文件过大时解析与渲染可能较慢甚至卡顿，建议先进行裁剪或简化后再上传。",
  },
  {
    q: "可以导出为什么格式？",
    a: "目前支持将解析结果一键导出为标准 GeoJSON（.geojson）格式，可直接用于各类地图库（Mapbox、Leaflet、MapLibre）与 GIS 软件。",
  },
  {
    q: "数据会被上传到服务器吗？",
    a: "不会。Shapefile 的解析、可视化与导出全部在你的浏览器端完成，文件内容不会离开本机，可放心使用。",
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
    { "@type": "ListItem", position: 2, name: "在线查看", item: "/#viewer" },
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
        <Link href="/#viewer" className="transition hover:text-brand-600">在线查看</Link>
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
        <ShapefileViewer />
      </div>

      {/* 说明 */}
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>
          将
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.shp</code>
          单文件，或包含
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">shp + dbf + shx</code>
          的
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.zip</code>
          压缩包拖入上传区，或点击「选择文件」上传。浏览器端使用 shpjs 解析，自动在地图展示几何与属性表。
        </p>
        <p>
          解析成功后可一键「导出为 GeoJSON」便于后续使用。注意：单独的 .shp 可解析几何，但属性需要 .dbf，因此建议打包 zip 上传以获得完整属性。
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
