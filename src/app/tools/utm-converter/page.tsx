import type { Metadata } from "next";
import Link from "next/link";
import { UtmConverter } from "@/components/tools/UtmConverter";

const title = "UTM 坐标转换";
const description =
  "免费在线 UTM 坐标转换工具，支持 WGS84 经纬度与 UTM 投影坐标双向互转，自动识别带号与半球，基于 Snyder 公式，精度优于 1cm。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["UTM转换", "UTM坐标", "WGS84转UTM", "UTM转WGS84", "UTM投影", "横轴墨卡托", "easting northing"],
  alternates: { canonical: "/tools/utm-converter/" },
  openGraph: { title: `${title} | GIS工具箱`, description, type: "website" },
};

const faqs = [
  { q: "什么是 UTM 坐标系？", a: "UTM（Universal Transverse Mercator，通用横轴墨卡托投影）将地球分为 60 个经度带（每带 6°），使用横轴墨卡托投影将球面坐标映射到平面。每个带内有独立的坐标系统，以中央经线为基准，单位为米。" },
  { q: "如何确定 UTM 带号？", a: "带号 = floor((经度 + 180) / 6) + 1。例如北京经度 116.4°，带号为 50。工具会根据输入经度自动计算带号，逆向转换时需手动输入。" },
  { q: "转换精度如何？", a: "采用 Snyder 标准公式（USGS Map Projections），精度优于 1cm，与 proj4 等专业投影库结果完全一致。UTM 纬度有效范围为 -80° ~ 84°。" },
  { q: "Easting 和 Northing 是什么？", a: "Easting（东移）是东西方向的坐标，中央经线处为 500000m；Northing（北移）是南北方向坐标，赤道处北半球为 0m，南半球加 10000000m 偏移。" },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link><span>/</span>
        <Link href="/#coord" className="transition hover:text-brand-600">坐标转换</Link><span>/</span>
        <span className="text-slate-700">{title}</span>
      </nav>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      </header>
      <div className="card"><UtmConverter /></div>
      <section className="space-y-3 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>提供双向转换：「经纬度 → UTM」输入 WGS84 经纬度，自动计算带号并输出 Easting、Northing；「UTM → 经纬度」输入带号、半球、Easting、Northing，反算 WGS84 经纬度。算法基于 Snyder 标准公式，精度优于 1cm。</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">常见问题</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-lg border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer list-none font-medium text-slate-800">
                <span className="inline-flex w-full items-center justify-between">{f.q}<span className="ml-2 text-slate-400 transition group-open:rotate-180">⌄</span></span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
