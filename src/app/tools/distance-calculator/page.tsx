import type { Metadata } from "next";
import Link from "next/link";
import { DistanceCalculator } from "@/components/tools/DistanceCalculator";

const title = "两点距离计算";
const description =
  "免费在线经纬度两点距离计算工具，同时提供 Haversine 球面距离与 Vincenty 椭球精确距离，支持米、千米、英里、海里单位换算。全部在浏览器端计算。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["经纬度距离", "两点距离", "Haversine", "Vincenty", "球面距离", "地理距离计算", "坐标距离"],
  alternates: { canonical: "/tools/distance-calculator/" },
  openGraph: { title: `${title} | GIS工具箱`, description, type: "website" },
};

const faqs = [
  { q: "Haversine 和 Vincenty 有什么区别？", a: "Haversine 假设地球是完美球体，计算速度快但精度约 0.3%；Vincenty 基于 WGS84 椭球参数，精度可达 0.5mm，更适合需要高精度的场景。" },
  { q: "为什么两种算法结果略有不同？", a: "地球并非完美球体而是椭球体（赤道半径大于极半径），Haversine 使用平均半径忽略了这一扁率，Vincenty 则考虑了椭球形状，因此结果存在数百米的差异属正常现象。" },
  { q: "支持哪些单位？", a: "支持米（m）、千米（km）、英里（mi）、海里（nmi）四种单位的实时换算。" },
  { q: "数据会上传吗？", a: "不会。所有计算在浏览器端完成，坐标数据不离开本机。" },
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
        <Link href="/#calc" className="transition hover:text-brand-600">几何计算</Link><span>/</span>
        <span className="text-slate-700">{title}</span>
      </nav>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      </header>
      <div className="card"><DistanceCalculator /></div>
      <section className="space-y-3 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>输入两个点的经纬度坐标（WGS84），工具会同时计算 Haversine 球面距离和 Vincenty 椭球精确距离。可在米、千米、英里、海里之间切换单位。Vincenty 算法基于 WGS84 椭球参数，精度优于 1mm。</p>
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
