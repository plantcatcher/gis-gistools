import type { Metadata } from "next";
import Link from "next/link";
import { WktConverter } from "@/components/tools/WktConverter";

const title = "WKT 与 GeoJSON 互转";
const description =
  "在线 WKT (Well-Known Text) 与 GeoJSON 双向转换工具，支持 Point、LineString、Polygon 等所有常见几何类型，转换结果可在地图预览。浏览器端处理，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "WKT转GeoJSON",
    "GeoJSON转WKT",
    "WKT转换",
    "Well-Known Text",
    "WKT解析",
    "WKT在线转换",
  ],
  alternates: { canonical: "/tools/wkt-converter/" },
  openGraph: {
    title: `${title} | GIS工具箱`,
    description,
    type: "website",
  },
};

const faqs = [
  {
    q: "什么是 WKT？",
    a: "WKT（Well-Known Text）是一种由开放地理空间联盟（OGC）定义的文本标记语言，用于表示矢量几何对象。它以纯文本形式描述几何类型与坐标，例如 POINT (116.404 39.915) 表示一个点。WKT 常用于空间数据库（如 PostGIS、MySQL Spatial）和 GIS 软件之间的数据交换。",
  },
  {
    q: "WKT 支持哪些几何类型？",
    a: "本工具支持全部标准 WKT 几何类型：Point（点）、MultiPoint（多点）、LineString（线）、MultiLineString（多线）、Polygon（面）、MultiPolygon（多面）以及 GeometryCollection（几何集合）。支持含 Z 值的三维坐标输入。",
  },
  {
    q: "WKT 和 GeoJSON 有什么区别？",
    a: "WKT 是紧凑的纯文本格式，侧重几何表达，不含属性信息，适合数据库存储与查询；GeoJSON 基于 JSON，结构更丰富，可同时携带几何与属性（properties），且原生支持 Web 与 JavaScript 处理。两者可无损互转几何部分，但 GeoJSON 的属性在转为 WKT 时会丢失。",
  },
  {
    q: "可以批量转换吗？",
    a: "本工具每次处理一条 WKT 或一个 GeoJSON FeatureCollection。若你的 FeatureCollection 包含多个要素，转换为 WKT 时会自动合并为 GeometryCollection；反向转换时，单个 WKT 几何会输出为包含一个要素的 FeatureCollection。如需大批量处理，可分多次转换或下载结果后用脚本批处理。",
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
        <WktConverter />
      </div>

      {/* 说明 */}
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>
          通过顶部 Tab 切换转换方向。选择「WKT → GeoJSON」时，在文本框输入 WKT 字符串（如
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">POINT (116.404 39.915)</code>），
          点击「转换」即可得到格式化的 GeoJSON，并可在地图上预览、下载为 .geojson 文件。
        </p>
        <p>
          选择「GeoJSON → WKT」时，输入合法的 GeoJSON 文本（支持 FeatureCollection、Feature 或纯 Geometry），
          点击「转换」即可得到 WKT 字符串，可一键复制，同时提供地图预览。若要素多于一个，将合并输出为 GeometryCollection。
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
