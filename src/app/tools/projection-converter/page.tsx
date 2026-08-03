import type { Metadata } from "next";
import Link from "next/link";
import { ProjectionConverter } from "@/components/tools/ProjectionConverter";

const title = "投影坐标转换（墨卡托 / 高斯）";
const description =
  "在线进行投影坐标转换：WGS84 经纬度与 Web Mercator(EPSG:3857) 互转；WGS84 与高斯-克吕格(CGCS2000) 3°/6° 分带互转；并提供七参数（布尔莎）基准变换。浏览器端运行。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["投影转换", "高斯-克吕格", "Web Mercator", "EPSG3857", "CGCS2000", "七参数基准变换", "布尔莎", "坐标投影"],
  alternates: { canonical: "/tools/projection-converter/" },
  openGraph: { title: `${title} | GIS工具箱`, description, type: "website" },
};

const faqs = [
  {
    q: "高斯-克吕格带号怎么选？",
    a: "3° 带号 = 中央经线 ÷ 3（如中央经线 120°E 对应 40 带）；6° 带号 = (中央经线 + 3) ÷ 6（120°E 对应 21 带）。我国常用 3° 带覆盖 roughly 25–45 带。选错带号会导致坐标整体偏移。",
  },
  {
    q: "Web Mercator 与 WGS84 有什么区别？",
    a: "WGS84 是经纬度（度）的地理坐标系；Web Mercator(EPSG:3857) 是把地球投影到平面的投影坐标系，单位是米，高纬度会明显拉伸。Web 地图瓦片（如 OSM）底层多用此投影。",
  },
  {
    q: "七参数基准变换的预设参数准确吗？",
    a: "预设（如北京54→WGS84、西安80→WGS84）为区域经验近似值，精度在米级、适合一般应用。工程级精度需以当地测绘主管部门公布的七参数为准，工具允许手动修改全部参数。",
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
    { "@type": "ListItem", position: 2, name: "坐标转换", item: "/#coord" },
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
        <Link href="/#coord" className="transition hover:text-brand-600">坐标转换</Link>
        <span>/</span>
        <span className="text-slate-700">{title}</span>
      </nav>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      </header>
      <div className="card">
        <ProjectionConverter />
      </div>
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>选择转换模式后，填写经纬度（正算）或投影坐标（反算）即可实时得到结果。高斯-克吕格模式可选 3°/6° 分带与带号；七参数模式提供常用基准预设并支持手动编辑全部参数。</p>
        <p>常见场景：把 GPS 经纬度换算为测绘常用的高斯平面坐标；将 Web 地图米制坐标反算回经纬度；在不同大地基准间做近似换算。</p>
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
