import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OsmDownloader } from "@/components/tools/OsmDownloader";
import { getOsmCategory, osmCategories, osmLandingAdcodes } from "@/lib/osm-data";
import { getBoundaryNode } from "@/lib/boundaries-data";
import { absUrl, siteConfig } from "@/lib/site";
import { alternatesFor, ogBase } from "@/lib/i18n";

export const dynamic = "force-static";

export function generateStaticParams() {
  return osmCategories.map((c) => ({ cat: c.slug }));
}

const catKeyword: Record<string, string[]> = {
  roads: ["OSM道路数据", "道路网络下载", "道路geojson", "路网数据下载", "highway数据"],
  buildings: ["建筑轮廓数据", "建筑footprint", "建筑物数据下载", "building数据"],
  poi: ["POI数据下载", "兴趣点数据", "POI geojson", "osm poi", "商铺数据下载"],
  water: ["水系数据下载", "河流数据", "湖泊geojson", "水系shapefile"],
  landuse: ["土地利用数据", "landuse下载", "用地分类数据", "土地利用geojson"],
  transit: ["地铁数据下载", "公交站点数据", "公共交通数据", "铁路数据下载"],
  parks: ["公园绿地数据", "绿地geojson", "公园数据下载"],
};

export function generateMetadata({ params }: { params: { cat: string } }): Metadata {
  const cat = getOsmCategory(params.cat);
  if (!cat) return {};
  const title = `OSM${cat.zh}数据下载`;
  const description = `免费下载 OpenStreetMap ${cat.zh}数据：${cat.descZh}按行政区划在线查询，GeoJSON / Shapefile / KML / CSV 格式，WGS84 无偏移坐标，浏览器端处理。`;
  return {
    title,
    description,
    keywords: [...(catKeyword[cat.slug] ?? []), "OSM数据下载", "OpenStreetMap", "GIS数据下载"],
    alternates: alternatesFor("zh", `/osm-data/${cat.slug}/`),
    openGraph: { ...ogBase("zh", `/osm-data/${cat.slug}/`), title: `${title} | ${siteConfig.name}`, description },
  };
}

export default function OsmCategoryPage({ params }: { params: { cat: string } }) {
  const cat = getOsmCategory(params.cat);
  if (!cat) notFound();

  const regions = osmLandingAdcodes()
    .map((a) => getBoundaryNode(a))
    .filter((n): n is NonNullable<typeof n> => !!n)
    .sort((a, b) => a.a - b.a);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `OpenStreetMap ${cat.zh}数据`,
    description: cat.descZh,
    url: absUrl(`/osm-data/${cat.slug}/`),
    license: "https://opendatacommons.org/licenses/odbl/",
    creator: { "@type": "Organization", name: "OpenStreetMap contributors" },
    distribution: [
      { "@type": "DataDownload", encodingFormat: "application/geo+json" },
      { "@type": "DataDownload", encodingFormat: "application/zip" },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <Link href="/category/download/" className="transition hover:text-brand-600">资料下载</Link>
        <span>/</span>
        <Link href="/osm-data/" className="transition hover:text-brand-600">OSM 数据</Link>
        <span>/</span>
        <span className="text-slate-700">{cat.zh}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">OSM {cat.zh}数据下载</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          {cat.descZh}数据来自 OpenStreetMap 众包项目（ODbL 协议），为原生 WGS84 坐标。
          选择区域后在线查询，可下载 GeoJSON / Shapefile / KML / CSV。
          {cat.maxAreaKm2 <= 4000 && `受公共查询服务限制，此类别限 ${cat.maxAreaKm2.toLocaleString()} km² 以内区域（约区县级）。`}
        </p>
      </header>

      {/* 类别切换 */}
      <div className="flex flex-wrap gap-1.5">
        {osmCategories.map((c) => (
          <Link
            key={c.slug}
            href={`/osm-data/${c.slug}/`}
            className={
              "rounded-lg border px-3 py-1.5 text-sm transition " +
              (c.slug === cat.slug
                ? "border-brand-500 bg-brand-50 font-medium text-brand-700"
                : "border-slate-200 bg-white text-slate-600 hover:border-brand-300")
            }
          >
            {c.zh}
          </Link>
        ))}
      </div>

      {/* 交互下载器（类别固定为本页类别） */}
      <OsmDownloader fixedCategory={cat.slug} />

      {/* 区域落地页导航 */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-800">按地区下载{cat.zh}数据</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {regions.map((r) => (
            <Link
              key={r.a}
              href={`/osm-data/${cat.slug}/${r.a}/`}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700 hover:shadow"
            >
              {r.n}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
