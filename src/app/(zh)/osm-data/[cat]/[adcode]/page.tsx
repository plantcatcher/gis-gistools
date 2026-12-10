import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OsmDownloader } from "@/components/tools/OsmDownloader";
import { getOsmCategory, osmCategories, osmLandingAdcodes } from "@/lib/osm-data";
import { breadcrumbNodes, childNodes, getBoundaryNode } from "@/lib/boundaries-data";
import { absUrl, siteConfig } from "@/lib/site";
import { alternatesFor, ogBase } from "@/lib/i18n";

export const dynamic = "force-static";

// 生成 类别 × (省级 + 省会城市) 的长尾落地页
export function generateStaticParams() {
  const adcodes = osmLandingAdcodes();
  return osmCategories.flatMap((c) =>
    adcodes.map((a) => ({ cat: c.slug, adcode: String(a) }))
  );
}

const catKw: Record<string, string> = {
  roads: "道路数据",
  buildings: "建筑轮廓数据",
  poi: "POI数据",
  water: "水系数据",
  landuse: "土地利用数据",
  transit: "公共交通数据",
  parks: "公园绿地数据",
};

export function generateMetadata({ params }: { params: { cat: string; adcode: string } }): Metadata {
  const cat = getOsmCategory(params.cat);
  const node = getBoundaryNode(Number(params.adcode));
  if (!cat || !node) return {};
  const title = `${node.n}OSM${cat.zh}数据下载`;
  const description = `免费下载${node.n}${cat.zh}数据（OpenStreetMap）：${cat.descZh}在线查询后一键下载 GeoJSON / Shapefile / KML / CSV，WGS84 无偏移坐标，浏览器端处理无需注册。`;
  return {
    title,
    description,
    keywords: [
      `${node.n}${catKw[cat.slug] ?? cat.zh}`,
      `${node.n}osm数据`,
      `${node.n}geojson下载`,
      "OpenStreetMap数据下载",
    ],
    alternates: alternatesFor("zh", `/osm-data/${cat.slug}/${node.a}/`),
    openGraph: {
      ...ogBase("zh", `/osm-data/${cat.slug}/${node.a}/`),
      title: `${title} | ${siteConfig.name}`,
      description,
    },
  };
}

export default function OsmCategoryRegionPage({ params }: { params: { cat: string; adcode: string } }) {
  const cat = getOsmCategory(params.cat);
  const node = getBoundaryNode(Number(params.adcode));
  if (!cat || !node) notFound();
  // 只允许清单内的区域生成页面（避免任意 adcode 穿透）
  if (!osmLandingAdcodes().includes(node.a)) notFound();

  const crumbs = breadcrumbNodes(node.a);
  const parentChain = crumbs.filter((c) => c.a !== node.a);
  const children = childNodes(node.a).sort((a, b) => a.a - b.a);
  const siblings = children.length ? children : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${node.n}${cat.zh}数据（OpenStreetMap）`,
    description: `${node.n}${cat.zh}数据在线查询与下载，GeoJSON / Shapefile / KML / CSV 格式`,
    url: absUrl(`/osm-data/${cat.slug}/${node.a}/`),
    license: "https://opendatacommons.org/licenses/odbl/",
    creator: { "@type": "Organization", name: "OpenStreetMap contributors" },
    spatialCoverage: { "@type": "Place", name: node.n },
    distribution: [
      { "@type": "DataDownload", encodingFormat: "application/geo+json" },
      { "@type": "DataDownload", encodingFormat: "application/zip" },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <Link href="/category/download/" className="transition hover:text-brand-600">资料下载</Link>
        <span>/</span>
        <Link href="/osm-data/" className="transition hover:text-brand-600">OSM 数据</Link>
        <span>/</span>
        <Link href={`/osm-data/${cat.slug}/`} className="transition hover:text-brand-600">{cat.zh}</Link>
        {parentChain
          .filter((c) => c.a !== 100000)
          .map((c) => (
            <span key={c.a} className="flex items-center gap-1.5">
              <span>/</span>
              <Link href={`/osm-data/${cat.slug}/${c.a}/`} className="transition hover:text-brand-600">
                {c.n}
              </Link>
            </span>
          ))}
        <span>/</span>
        <span className="text-slate-700">{node.n}</span>
      </nav>

      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{node.n}{cat.zh}数据下载</h1>
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">OpenStreetMap</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">WGS84 · ODbL</span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          {node.n}的{cat.zh}数据（{cat.descZh}）来自 OpenStreetMap 众包项目，
          点击下方「开始查询」在线获取最新数据，可下载 GeoJSON / Shapefile / KML / CSV。
          查询范围过大时建议选择下级区县。
        </p>
      </header>

      <OsmDownloader initialAdcode={node.a} fixedCategory={cat.slug} />

      {/* 下级区域：直接在上方选择器中切换（这些区域不生成独立落地页，
          但选择器选定后查询与下载流程完全相同） */}
      {siblings.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-800">{node.n}下辖区域</h2>
          <p className="mb-3 text-xs text-slate-500">大范围查询易超时，建议改用以下区县范围——在上方「查询区域」第二级下拉中直接选择即可：</p>
          <div className="flex flex-wrap gap-1.5">
            {siblings.map((c) => (
              <span
                key={c.a}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-600"
              >
                {c.n}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
