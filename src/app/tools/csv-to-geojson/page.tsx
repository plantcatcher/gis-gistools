import type { Metadata } from "next";
import Link from "next/link";
import { CsvToGeoJson } from "@/components/tools/CsvToGeoJson";

const title = "CSV 转 GeoJSON";
const description =
  "免费在线 CSV 转 GeoJSON 工具，将包含经纬度的 CSV 数据转换为 GeoJSON Point 要素，支持自定义列名与地图预览。浏览器端转换，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "CSV转GeoJSON",
    "csv to geojson",
    "CSV转换",
    "CSV坐标转换",
    "Excel转GeoJSON",
    "CSV点数据转换",
  ],
  alternates: { canonical: "/tools/csv-to-geojson/" },
  openGraph: {
    title: `${title} | GIS工具箱`,
    description,
    type: "website",
  },
};

const faqs = [
  {
    q: "CSV 格式有什么要求？",
    a: "CSV 文件第一行需为表头（列名），后续每行为一条数据。必须包含经度和纬度两列（数值类型），列名可以是 lng / lon / longitude / 经度 与 lat / latitude / 纬度，工具会自动识别。各字段之间用逗号分隔，含逗号的字段可用双引号包裹（如 \"北京, 中国\"）。",
  },
  {
    q: "如何指定经纬度列？",
    a: "默认情况下工具会自动从表头检测经纬度列。如果自动识别失败或你想手动指定，可在「经度列名」「纬度列名」输入框中填写对应的表头名称，再点击转换。输入框留空时也会触发自动检测。",
  },
  {
    q: "支持多少条数据？",
    a: "本工具在浏览器端解析 CSV 并生成 GeoJSON，可处理的条数取决于浏览器可用内存。通常几万条以内的点数据都能流畅转换与预览；如需处理更大规模数据，建议在本地使用脚本批量处理。",
  },
  {
    q: "可以保留其他列吗？",
    a: "可以。CSV 中的每一列（包括经纬度列）都会作为属性（properties）完整保留在每个 Point 要素中，转换后的 GeoJSON 不会丢失任何字段信息，可直接用于下游分析或地图渲染。",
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
        <CsvToGeoJson />
      </div>

      {/* 说明 */}
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>
          在「粘贴 CSV」标签页直接粘贴 CSV 文本，或在「上传文件」标签页选择
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.csv</code> / 
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.txt</code>
          文件。第一行为表头，需包含经纬度列。可在配置区手动指定经纬度列名，留空则自动检测。点击「转换为 GeoJSON」即可生成 Point 要素集合，支持地图预览、复制与下载。
        </p>
        <p>
          每行数据会被转换为一个 GeoJSON Point 要素，经纬度之外的列（如名称、人口等）将完整保留在要素属性中。所有解析与转换均在你 的浏览器端完成，CSV 数据不会上传到任何服务器。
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
