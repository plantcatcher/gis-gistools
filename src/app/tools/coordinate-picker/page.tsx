import type { Metadata } from "next";
import Link from "next/link";
import { CoordinatePicker } from "@/components/tools/CoordinatePicker";

const title = "地图坐标拾取器";
const description =
  "在交互地图上单击即可拾取经纬度，可切换 OSM（全球，WGS84）或高德（国内，GCJ02）底图，自动换算三套坐标系与度分秒，浏览器端运行，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["坐标拾取", "地图取点", "经纬度拾取", "地图坐标", "点击获取坐标", "WGS84拾取", "坐标拾取器"],
  alternates: { canonical: "/tools/coordinate-picker/" },
  openGraph: { title: `${title} | GIS工具箱`, description, type: "website" },
};

const faqs = [
  {
    q: "拾取的坐标属于哪个坐标系？",
    a: "取决于你选择的底图：默认 OSM 底图为 WGS84（GPS）；切换到「高德地图（国内）」后，底图瓦片本身是 GCJ02（火星坐标系），拾取到的坐标即属 GCJ02。工具会把当前底图坐标系作为源，自动换算其余两套数值，并给源坐标系一栏标注「底图坐标系」标签。",
  },
  {
    q: "GCJ02 / BD09 坐标有什么用？",
    a: "国内高德、腾讯、谷歌中国地图使用 GCJ02；百度地图使用 BD09。把拾取的 WGS84 坐标转换成对应坐标系后，才能在这些地图上精确定位，否则会偏移几十到几百米。",
  },
  {
    q: "可以在手机上使用吗？",
    a: "可以。页面为响应式设计，在手机浏览器中同样可以缩放地图并点选坐标。所有计算均在设备本地完成，坐标不会上传。",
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
        <CoordinatePicker />
      </div>
      <section className="prose-custom space-y-4 text-sm leading-relaxed text-slate-600">
        <h2 className="text-lg font-semibold text-slate-900">使用说明</h2>
        <p>在地图上单击任意位置即可拾取该点坐标；也可在输入框手动填写经纬度。地图左上角可切换底图——国内网络推荐「高德地图（国内）」加载更稳。工具会把当前底图坐标系作为源，同步换算出 WGS84、GCJ02、BD09 三套数值与度分秒，点击"复制"即可使用，带「底图坐标系」标签的一栏即你拾取的原始坐标。</p>
        <p>常见场景：从地图直接获取某地点坐标用于打点；为百度/高德地图准备对应坐标系的坐标；校对他人提供的坐标所属系。</p>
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
