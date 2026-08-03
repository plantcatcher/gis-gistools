import type { Metadata } from "next";
import Link from "next/link";
import { GeoJsonFormatter } from "@/components/tools/GeoJsonFormatter";

const title = "GeoJSON 格式化 / 校验";
const description =
  "在线格式化美化、压缩 GeoJSON，并进行结构校验（类型、坐标范围、多边形环闭合），输出要素统计与边界框。浏览器端运行，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["GeoJSON格式化", "GeoJSON校验", "GeoJSON美化", "GeoJSON压缩", "GeoJSON验证", "JSON校验", "GeoJSON工具"],
  alternates: { canonical: "/tools/geojson-formatter/" },
  openGraph: { title: `${title} | GIS工具箱`, description, type: "website" },
};

const faqs = [
  {
    q: "校验会检查哪些内容？",
    a: "检查顶层类型是否正确、要素结构是否合法、坐标是否为有限数字且经纬度在合理范围（经度 -180~180，纬度 -90~90），以及多边形外环是否闭合。错误会逐条列出，便于定位。",
  },
  {
    q: "“格式化美化”和“压缩”有什么区别？",
    a: "美化会给 JSON 添加缩进与换行，便于阅读；压缩则移除所有空白，生成单行紧凑文本，体积更小，适合传输或接口调用。两者都不改变数据本身。",
  },
  {
    q: "多边形“未闭合”的警告要紧吗？",
    a: "多数 GIS 软件会自动闭合首尾不重合的多边形环，因此仅为警告。但若要导入对格式严格的应用（如某些数据库），建议先闭合首尾坐标以避免解析异常。",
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
        <GeoJsonFormatter />
      </div>
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>粘贴或上传 GeoJSON 后，点击“格式化美化”或“压缩”调整样式，工具会实时校验结构并展示要素数量、几何类型统计与边界框。可一键复制或下载结果。</p>
        <p>常见场景：调试接口返回的 GeoJSON；在提交给 GIS 软件前做结构体检；把紧凑单行数据展开便于人工核对。</p>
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
