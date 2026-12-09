import { tools, categoryLabels, type ToolCategory } from "@/lib/tools";
import Link from "next/link";
import { ToolCard } from "@/components/ToolCard";
import { toolCardData } from "@/lib/tools.i18n";
import { ToolSearch } from "@/components/ToolSearch";
import { AdBanner } from "@/components/ads/AdBanner";

const categoryOrder: ToolCategory[] = ["coord", "calc", "viewer", "convert"];

const categoryIntros: Record<ToolCategory, string> = {
  coord: "经纬度与坐标系互转，国内 WGS84 / GCJ02 / BD09 偏移转换的高频工具。",
  calc: "基于经纬度的几何量算：距离、面积、缓冲区，浏览器端实时计算。",
  viewer: "粘贴或上传文件即可在地图可视化，无需安装软件。",
  convert: "常见地理格式一键互转，结果可直接下载。",
};

const quickLinks = [
  { label: "经纬度转换", href: "/tools/coordinate-converter/" },
  { label: "地图测距测面", href: "/tools/map-measure/" },
  { label: "行政区划边界下载", href: "/boundaries/" },
  { label: "热力图生成器", href: "/tools/heatmap-generator/" },
  { label: "地址转经纬度", href: "/tools/geocode/" },
  { label: "Excel 批量坐标转换", href: "/tools/batch-coordinate-converter/" },
  { label: "GeoJSON 转 SHP", href: "/tools/geojson-to-shp/" },
  { label: "经纬度查地址", href: "/tools/reverse-geocode/" },
];

export default function Home() {
  const liveCount = tools.filter((t) => t.status === "live").length;

  return (
    <div className="space-y-12">
      {/* Hero 区 */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 px-8 py-12 sm:px-10 sm:py-14">
        {/* 极淡网格底纹 */}
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.04) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 font-mono text-xs text-brand-700">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-500" />
            GIS TOOLS · 浏览器端运行 · 数据零上传
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            免费在线 <span className="text-brand-700">GIS 工具箱</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            坐标转换、几何计算、GeoJSON / Shapefile 在线查看、KML / GPX 互转——还能反向导出、地图拾取坐标、做投影与缓冲区运算。打开即用，
            <span className="font-medium text-brand-700">数据不上传</span>。
          </p>
          {/* 工具搜索 */}
          <ToolSearch
            items={tools
              .filter((t) => t.status === "live")
              .map(({ slug, title, description, keywords, href }) => ({ slug, title, description, keywords, href }))}
          />

          {/* 高频快捷入口 */}
          <div className="mt-4 flex flex-wrap gap-2">
            {quickLinks.map((q) => (
              <a
                key={q.label}
                href={q.href}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
              >
                {q.label}
              </a>
            ))}
          </div>

          {/* 统计 */}
          <div className="mt-8 flex flex-wrap gap-8">
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900">{liveCount}</p>
              <p className="text-xs text-slate-500">在线工具</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900">4</p>
              <p className="text-xs text-slate-500">工具分类</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900">100%</p>
              <p className="text-xs text-slate-500">客户端计算</p>
            </div>
          </div>
        </div>
      </section>

      {/* 广告位：Hero 与工具列表之间 */}
      <AdBanner />

      {categoryOrder.map((cat) => {
        const items = tools.filter((t) => t.category === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat} id={cat} className="scroll-mt-20">
            <div className="mb-4 flex items-baseline justify-between border-b border-slate-200 pb-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <span className="inline-block h-4 w-1 rounded-full bg-brand-600" />
                <Link href={`/category/${cat}/`} className="transition hover:text-brand-700">
                  {categoryLabels[cat]}
                </Link>
              </h2>
              <p className="hidden text-sm text-slate-500 sm:block">
                {categoryIntros[cat]}
                <Link href={`/category/${cat}/`} className="ml-2 text-brand-600 hover:text-brand-700">
                  全部 →
                </Link>
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((tool) => (
                <ToolCard key={tool.slug} tool={toolCardData(tool, "zh")} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
