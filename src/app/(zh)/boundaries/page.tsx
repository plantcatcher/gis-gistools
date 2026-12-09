import type { Metadata } from "next";
import Link from "next/link";
import { boundaryNodes } from "@/lib/boundaries-data";
import { siteConfig } from "@/lib/site";
import { alternatesFor, ogBase } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "行政区划边界数据下载",
  description:
    "免费下载中国行政区划边界数据：全国省、市、区县级边界 GeoJSON / Shapefile / KML，GCJ02 与 WGS84 双坐标系，在线地图预览、面积周长查询，浏览器端处理。",
  keywords: [
    "行政区划边界",
    "边界数据下载",
    "行政区划geojson",
    "省市县边界",
    "shapefile下载",
    "区划边界下载",
  ],
  alternates: alternatesFor("zh", "/boundaries/"),
  openGraph: {
    ...ogBase("zh", "/boundaries/"),
    title: `行政区划边界数据下载 | ${siteConfig.name}`,
    description: "全国省、市、区县级边界 GeoJSON / Shapefile / KML 免费下载，GCJ02 与 WGS84 双坐标系。",
  },
};

const levelOrder = ["province", "city", "district"] as const;

export default function BoundariesIndex() {
  const provinces = boundaryNodes
    .filter((n) => n.l === "province")
    .sort((a, b) => a.a - b.a);

  const counts = {
    province: boundaryNodes.filter((n) => n.l === "province").length,
    city: boundaryNodes.filter((n) => n.l === "city").length,
    district: boundaryNodes.filter((n) => n.l === "district").length,
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">首页</Link>
        <span>/</span>
        <Link href="/category/download/" className="transition hover:text-brand-600">资料下载</Link>
        <span>/</span>
        <span className="text-slate-700">行政区划边界</span>
      </nav>

      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">行政区划边界数据下载</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          全国 {counts.province} 个省级、{counts.city} 个地级、{counts.district} 个县级行政区划的边界数据，
          支持在线预览与 GeoJSON（GCJ02 / WGS84）、Shapefile、KML 格式下载。数据来源于高德行政区划，经简化处理，适合可视化与 Web 开发。
        </p>
      </header>

      {/* 全国 */}
      <Link
        href="/boundaries/100000/"
        className="flex items-center justify-between rounded-xl border border-brand-300 bg-brand-50 p-5 shadow-sm transition hover:border-brand-400 hover:shadow-md"
      >
        <div>
          <h2 className="font-semibold text-brand-800">中华人民共和国（全国边界）</h2>
          <p className="mt-1 text-xs text-brand-600">含全部省级子区划 · adcode 100000</p>
        </div>
        <span className="text-brand-400">→</span>
      </Link>

      {/* 省级列表 */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-800">省级行政区</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {provinces.map((p) => (
            <Link
              key={p.a}
              href={`/boundaries/${p.a}/`}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700 hover:shadow"
            >
              {p.n}
              {p.cn > 0 && <span className="ml-1.5 text-xs font-normal text-slate-400">{p.cn} 下级</span>}
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs leading-relaxed text-slate-500">
          数据说明：边界来源于高德地图行政区划数据（GCJ02 火星坐标系），经抽稀简化。每个区划页面提供 GCJ02 与
          WGS84 两种坐标系的 GeoJSON 下载，以及 Shapefile、KML 格式。适用于地图可视化、区域筛选、Web 开发等场景，
          不构成测绘成果，边界画法以官方标准地图为准。
        </p>
      </div>
    </div>
  );
}
