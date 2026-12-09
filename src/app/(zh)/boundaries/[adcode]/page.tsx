import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { boundaryNodes, getBoundaryNode, breadcrumbNodes, childNodes } from "@/lib/boundaries-data";
import { BoundaryViewer } from "@/components/tools/BoundaryViewer";
import { absUrl } from "@/lib/site";
import { alternatesFor, ogBase } from "@/lib/i18n";

export const dynamic = "force-static";

// 为每个区划生成静态页面（3000+ 长尾落地页）
export function generateStaticParams() {
  return boundaryNodes.map((n) => ({ adcode: String(n.a) }));
}

const levelLabel: Record<string, string> = {
  country: "全国",
  province: "省级",
  city: "地级",
  district: "县级",
};

export function generateMetadata({ params }: { params: { adcode: string } }): Metadata {
  const node = getBoundaryNode(Number(params.adcode));
  if (!node) return {};
  const level = levelLabel[node.l] ?? "";
  const isCountry = node.l === "country";
  const title = isCountry
    ? "中国行政区划边界数据下载"
    : `${node.n}地图边界数据下载`;
  const description = isCountry
    ? "免费下载中国全国行政区划边界 GeoJSON / Shapefile / KML，GCJ02 与 WGS84 双坐标系，在线预览面积周长。浏览器端处理，无需注册。"
    : `免费下载${node.n}（adcode ${node.a}）${level}行政区划边界：GeoJSON（GCJ02 / WGS84）、Shapefile、KML 格式，在线地图预览、面积周长查询。浏览器端处理，无需注册，可直接用于 QGIS / ArcGIS / 地图开发。`;
  return {
    title,
    description,
    keywords: [
      `${node.n}边界`,
      `${node.n}geojson`,
      `${node.n}地图`,
      `${node.n}行政区划`,
      "行政区划边界下载",
      `${level}边界数据`,
    ],
    alternates: alternatesFor("zh", `/boundaries/${node.a}/`),
    openGraph: { ...ogBase("zh", `/boundaries/${node.a}/`), title: `${title} | GIS工具箱`, description },
  };
}

export default function BoundaryPage({ params }: { params: { adcode: string } }) {
  const adcode = Number(params.adcode);
  const node = getBoundaryNode(adcode);
  if (!node) notFound();

  const crumbs = breadcrumbNodes(adcode);
  const children = childNodes(adcode).sort((a, b) => a.a - b.a);
  const parentChain = crumbs.filter((c) => c.a !== adcode);
  const level = levelLabel[node.l] ?? "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${node.n}行政区划边界数据`,
    description: `${node.n}${level}行政区划边界，GeoJSON / Shapefile / KML 格式下载`,
    url: absUrl(`/boundaries/${node.a}/`),
    license: "https://www.amap.com/",
    spatialCoverage: { "@type": "Place", name: node.n },
    distribution: [
      { "@type": "DataDownload", encodingFormat: "application/geo+json" },
      { "@type": "DataDownload", encodingFormat: "application/zip" },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* 面包屑 */}
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <Link href="/category/download/" className="transition hover:text-brand-600">资料下载</Link>
        <span>/</span>
        <Link href="/boundaries/" className="transition hover:text-brand-600">行政区划边界</Link>
        {parentChain
          .filter((c) => c.a !== 100000)
          .map((c) => (
            <span key={c.a} className="flex items-center gap-1.5">
              <span>/</span>
              <Link href={`/boundaries/${c.a}/`} className="transition hover:text-brand-600">
                {c.n}
              </Link>
            </span>
          ))}
        <span>/</span>
        <span className="text-slate-700">{node.n}</span>
      </nav>

      {/* 标题 */}
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{node.n}边界数据</h1>
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
            {level}区划
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
            adcode {node.a}
          </span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          {node.n}{level}行政区划边界的在线预览与下载：GeoJSON（GCJ02 / WGS84）、Shapefile、KML 四种格式。
          数据来源于高德行政区划，经简化处理，浏览器端转换，无需注册。
        </p>
      </header>

      {/* 查看器 */}
      <BoundaryViewer adcode={node.a} name={node.n} />

      {/* 下级区划 */}
      {children.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-800">
            {node.n}下辖{children.length}个区划
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {children.map((c) => (
              <Link
                key={c.a}
                href={`/boundaries/${c.a}/`}
                className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700 hover:shadow"
              >
                {c.n}
                <span className="ml-1.5 text-xs font-normal text-slate-400">{c.a}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
