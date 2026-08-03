import type { Metadata } from "next";
import Link from "next/link";
import { BatchConverter } from "@/components/tools/BatchConverter";

const title = "批量坐标转换";
const description =
  "批量上传 CSV 坐标数据，一键将 WGS84、GCJ02（火星坐标）、BD09（百度坐标）互转。支持自定义列名，结果可直接下载。浏览器端处理，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "批量坐标转换",
    "CSV坐标转换",
    "批量WGS84转GCJ02",
    "批量坐标偏移",
    "Excel坐标转换",
    "批量经纬度转换",
  ],
  alternates: { canonical: "/tools/batch-coordinate-converter/" },
  openGraph: {
    title: `${title} | GIS工具箱`,
    description,
    type: "website",
  },
};

const faqs = [
  {
    q: "CSV 格式有什么要求？",
    a: "CSV 第一行必须是表头，用逗号分隔，并包含经度和纬度两列（默认列名为 lng 和 lat，可在配置区自定义）。其余每行为一条坐标记录。支持双引号包裹的字段，常见于名称中包含逗号的情况。你可以从 Excel 另存为 CSV 后直接上传。",
  },
  {
    q: "支持多少条数据？",
    a: "理论上没有数量限制，取决于你的电脑性能与浏览器内存。通常数万条坐标可在几秒内完成转换。表格预览仅显示前 100 行，但「下载 CSV」会导出全部转换结果。",
  },
  {
    q: "转换精度如何？",
    a: "WGS84↔GCJ02 采用国测局标准加密算法，GCJ02→WGS84 使用迭代反算，精度可达厘米级；BD09↔GCJ02 采用百度官方偏移公式。批量转换与单点转换使用同一套算法，结果一致。",
  },
  {
    q: "数据会上传吗？",
    a: "不会。所有 CSV 解析与坐标转换都在你的浏览器端完成，文件内容不会离开本机，可放心处理敏感的位置数据。",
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
        <BatchConverter />
      </div>

      {/* 说明 */}
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>
          切换到「粘贴 CSV」可直接在文本框输入或粘贴坐标数据；切换到「上传文件」可选择本地
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.csv</code> /
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.txt</code>
          文件。CSV 第一行为表头，需包含经纬度列（默认列名
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">lng</code>、
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">lat</code>，可在配置区修改）。
        </p>
        <p>
          在配置区选择源坐标系与目标坐标系，点击「开始转换」即可。结果表格保留原始列并追加转换后的经纬度列（列名加目标坐标系后缀，如
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">lng_gcj02</code>、
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">lat_gcj02</code>），
          失败行会标红并显示原因，可一键下载完整结果。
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
