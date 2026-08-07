import type { Metadata } from "next";
import Link from "next/link";
import { CoordinateConverter } from "@/components/tools/CoordinateConverter";

const title = "经纬度 / 坐标系转换";
const description =
  "免费在线经纬度坐标系转换工具，支持 WGS84、GCJ02（火星坐标）、BD09（百度坐标）互转，并提供十进制与度分秒（DMS）切换。全部在浏览器端计算，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "经纬度转换",
    "坐标转换",
    "WGS84转GCJ02",
    "GCJ02转WGS84",
    "BD09转换",
    "火星坐标转换",
    "百度坐标转换",
    "度分秒转换",
    "GPS坐标转换",
  ],
  alternates: { canonical: "/tools/coordinate-converter/" },
  openGraph: {
    title: `${title} | GIS工具箱`,
    description,
    type: "website",
  },
};

const faqs = [
  {
    q: "WGS84、GCJ02、BD09 有什么区别？",
    a: "WGS84 是 GPS 与国际通用的地理坐标系；GCJ02（火星坐标）是国家测绘局在 WGS84 基础上加密的坐标系，高德、腾讯、谷歌中国地图均使用；BD09 是百度在 GCJ02 基础上再次偏移得到的坐标系，仅百度地图使用。",
  },
  {
    q: "为什么 GPS 定位的坐标在地图上偏移几百米？",
    a: "GPS 设备输出的是 WGS84 坐标，而国内地图（高德、百度等）使用 GCJ02 或 BD09，两者之间存在非线性偏移，直接叠加会导致位置偏移几十到几百米。使用本工具转换后即可正确对齐。",
  },
  {
    q: "转换结果准确吗？",
    a: "WGS84↔GCJ02 采用国测局标准加密算法，GCJ02→WGS84 使用迭代反算，精度可达厘米级；BD09↔GCJ02 采用百度官方偏移公式。实际偏差主要来源于原始坐标本身的采集精度。",
  },
  {
    q: "数据会被上传到服务器吗？",
    a: "不会。所有转换计算都在你的浏览器端完成，坐标数据不会离开本机，可放心使用。",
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
    { "@type": "ListItem", position: 2, name: "坐标转换", item: "/#coord" },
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
        <Link href="/#coord" className="transition hover:text-brand-600">坐标转换</Link>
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
        <CoordinateConverter />
      </div>

      {/* 说明 */}
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>
          选择输入坐标所属的坐标系（WGS84 / GCJ02 / BD09），输入坐标后即可实时得到另外两种坐标系的结果。
          支持十进制（如 <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">116.404, 39.915</code>）
          与度分秒（如 <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">116°24&apos;14.4&quot;E</code>）两种输入格式，结果可一键复制。
        </p>
        <p>
          常见场景：将手机 GPS 输出的 WGS84 坐标转为 GCJ02 以便在高德地图标记；或将百度地图拾取的 BD09 坐标转为 WGS84 用于 GIS 系统。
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
