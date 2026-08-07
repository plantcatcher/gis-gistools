import type { Metadata } from "next";
import Link from "next/link";
import { GeoJsonEditor } from "@/components/tools/GeoJsonEditor";

const title = "GeoJSON 在线绘制编辑器";
const description =
  "在交互地图上绘制点、线、面，编辑要素属性，导入已有 GeoJSON 并一键导出。浏览器端运行，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["GeoJSON编辑器", "地图绘制", "GeoJSON绘制", "在线绘制点线面", "GeoJSON属性编辑", "地图标注"],
  alternates: { canonical: "/tools/geojson-editor/" },
  openGraph: { title: `${title} | GIS工具箱`, description, type: "website" },
};

const faqs = [
  {
    q: "绘制的要素保存在哪里？",
    a: "全部仅存在于浏览器端内存，不会上传到任何服务器。刷新或关闭页面后数据会清空，请记得及时「下载 .geojson」或复制文本内容备份。",
  },
  {
    q: "支持哪些几何类型？",
    a: "编辑器可绘制点(Point)、线(LineString)、面(Polygon)。导入时同样支持对应的 Multi 类型与 GeometryCollection，会自动拆分为独立要素载入。",
  },
  {
    q: "导入后原有的属性字段会保留吗？",
    a: "会完整保留。导入的 GeoJSON 所有 properties 都会被载入，可在右侧面板查看、编辑、新增或删除字段。",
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
    <div className="mx-auto max-w-5xl space-y-8">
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
        <GeoJsonEditor />
      </div>
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>选择「画点 / 画线 / 画面」模式后在地图上点击即可添加要素：点单击落点；线、面每点一次加一个顶点，点击「完成绘制」结束（面会自动闭合）。切换到「选择」模式点击要素，可在右侧编辑其名称与自定义属性。</p>
        <p>常见场景：在底图上圈出一片区域做标注；把规划路线画成线要素；手工修正或新建少量矢量数据后再导出给 QGIS、ArcGIS 或接口使用。</p>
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
