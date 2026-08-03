import type { Metadata } from "next";
import Link from "next/link";
import { GeoJsonExport } from "@/components/tools/GeoJsonExport";

const title = "GeoJSON 转 KML / GPX / CSV";
const description =
  "免费在线将 GeoJSON 转换为 KML（Google Earth）、GPX（轨迹）或 CSV（表格），浏览器端处理，数据不上传，结果可一键下载。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["GeoJSON转KML", "GeoJSON转GPX", "GeoJSON转CSV", "KML导出", "GPX导出", "地理格式转换", "GeoJSON工具"],
  alternates: { canonical: "/tools/geojson-export/" },
  openGraph: { title: `${title} | GIS工具箱`, description, type: "website" },
};

const faqs = [
  {
    q: "KML、GPX、CSV 有什么区别？",
    a: "KML 是 Google Earth 的标记语言，适合在地图软件中可视化；GPX 是 GPS 轨迹标准，常用于运动记录与导航设备；CSV 是纯表格，方便在 Excel 中查看与二次处理。三者适用场景不同。",
  },
  {
    q: "转换后会丢失属性吗？",
    a: "不会。KML 通过 ExtendedData 完整保留属性字段；GPX 用 name 标签保留名称；CSV 将每个属性作为一列输出。多边形的环闭合信息也会在 KML/GPX 中保留。",
  },
  {
    q: "点以外的几何能转成 CSV 吗？",
    a: "可以。点要素会输出经纬度（lng/lat）两列；线、面等非点要素则输出 geometry_type 与 WKT 几何列，便于在表格中保存几何信息。",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <Link href="/#convert" className="transition hover:text-brand-600">格式转换</Link>
        <span>/</span>
        <span className="text-slate-700">{title}</span>
      </nav>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      </header>
      <div className="card">
        <GeoJsonExport />
      </div>
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>在左侧粘贴或上传 GeoJSON，选择输出格式（KML / GPX / CSV），右侧实时生成结果，点击下载即可保存。</p>
        <p>常见场景：将采集的 GeoJSON 点数据导出为 CSV 做统计分析；将面数据导出为 KML 在 Google Earth 中展示；将轨迹导出为 GPX 导入导航或运动 App。</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">常见问题</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-lg border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer list-none font-medium text-slate-800 marker:hidden">
                <span className="inline-flex w-full items-center justify-between">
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
