import type { Metadata } from "next";
import Link from "next/link";
import { OsmDownloader } from "@/components/tools/OsmDownloader";
import { osmCategories } from "@/lib/osm-data";
import { absUrl, siteConfig } from "@/lib/site";
import { alternatesFor, ogBase } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "OSM 数据下载：OpenStreetMap 分类数据免费下载",
  description:
    "免费下载 OpenStreetMap（OSM）分类数据：道路网络、建筑轮廓、兴趣点 POI、公共交通、水系、土地利用、公园绿地，按行政区划在线查询，GeoJSON / Shapefile / KML / CSV 格式，WGS84 无偏移坐标，浏览器端处理无需注册。",
  keywords: [
    "OSM数据下载",
    "OpenStreetMap数据",
    "OSM道路数据",
    "POI数据下载",
    "建筑轮廓数据",
    "overpass下载",
    "开源地图数据",
    "GIS数据下载",
  ],
  alternates: alternatesFor("zh", "/osm-data/"),
  openGraph: {
    ...ogBase("zh", "/osm-data/"),
    title: `OSM 数据下载 | ${siteConfig.name}`,
    description: "OpenStreetMap 分类数据在线查询下载：道路、建筑、POI、水系、土地利用，GeoJSON / Shapefile / KML 格式。",
  },
};

export default function OsmDataIndex() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "OSM 数据下载工具",
    description: "按行政区划在线查询下载 OpenStreetMap 分类数据，支持 GeoJSON / Shapefile / KML / CSV",
    url: absUrl("/osm-data/"),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <Link href="/category/download/" className="transition hover:text-brand-600">资料下载</Link>
        <span>/</span>
        <span className="text-slate-700">OSM 数据下载</span>
      </nav>

      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">OpenStreetMap 分类数据下载</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          按行政区划在线查询 OpenStreetMap（OSM）开源地图数据：道路网络、建筑轮廓、兴趣点 POI、公共交通、水系、
          土地利用、公园绿地七大类别。数据为原生 WGS84 坐标（GPS 无偏移），查询结果可下载为 GeoJSON、
          Shapefile、KML、CSV 格式，全部在浏览器端处理，无需注册。数据 © OpenStreetMap 贡献者（ODbL 协议）。
        </p>
      </header>

      {/* 类别导航 */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
        {osmCategories.map((c) => (
          <Link
            key={c.slug}
            href={`/osm-data/${c.slug}/`}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow"
          >
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
              {c.zh}
            </p>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{c.descZh}</p>
          </Link>
        ))}
      </div>

      {/* 交互下载器 */}
      <OsmDownloader />

      {/* 边界数据互链 */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs leading-relaxed text-slate-500">
          需要行政区划边界本身的数据？请前往
          <Link href="/boundaries/" className="mx-1 font-medium text-brand-600 hover:text-brand-700">行政区划边界下载</Link>
          （省、市、区县级，GeoJSON / Shapefile / KML）。OSM 数据与行政区划边界可叠加使用。
        </p>
      </div>
    </div>
  );
}
