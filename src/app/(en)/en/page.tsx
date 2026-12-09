import Link from "next/link";
import type { Metadata } from "next";
import { tools, type ToolCategory } from "@/lib/tools";
import { categoryLabel, categoryMetaEn, toolCardData, toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";
import { ToolCard } from "@/components/ToolCard";
import { ToolSearch } from "@/components/ToolSearch";
import { AdBanner } from "@/components/ads/AdBanner";

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/",
  title: "Free Online GIS Tools — Coordinate Conversion, GeoJSON & Shapefile",
  description:
    "Free browser-based GIS toolbox: WGS84 / GCJ02 / BD09 coordinate conversion, UTM and Gauss-Krüger projection, distance and area calculators, GeoJSON and Shapefile viewers, KML / GPX / TopoJSON converters and a map coordinate picker. Your data never leaves your device.",
  keywords: [
    "GIS tools",
    "coordinate converter",
    "GeoJSON viewer",
    "Shapefile viewer",
    "KML to GeoJSON",
    "UTM converter",
    "online GIS",
  ],
});

const categoryOrder: ToolCategory[] = ["coord", "calc", "viewer", "convert"];

const quickLinks = [
  { label: "Coordinate converter", href: "/en/tools/coordinate-converter/" },
  { label: "Distance between points", href: "/en/tools/distance-calculator/" },
  { label: "GeoJSON viewer", href: "/en/tools/geojson-viewer/" },
  { label: "KML to GeoJSON", href: "/en/tools/kml-to-geojson/" },
  { label: "Map coordinate picker", href: "/en/tools/coordinate-picker/" },
];

export default function EnHome() {
  const liveCount = tools.filter((t) => t.status === "live").length;

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 px-8 py-12 sm:px-10 sm:py-14">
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
            GIS TOOLS · RUNS IN YOUR BROWSER · NO DATA UPLOADED
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Free online <span className="text-brand-700">GIS toolbox</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Coordinate conversion, geometry calculations, GeoJSON and Shapefile viewers, KML / GPX / TopoJSON converters — plus
            export, map picking, projection and buffer tools. Open and go:{" "}
            <span className="font-medium text-brand-700">your data never leaves your device</span>.
          </p>
          <ToolSearch
            items={tools
              .filter((t) => t.status === "live")
              .map(({ slug, href }) => ({ slug, href, ...toolsEn[slug] }))}
          />

          <div className="mt-4 flex flex-wrap gap-2">
            {quickLinks.map((q) => (
              <Link
                key={q.href}
                href={q.href}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
              >
                {q.label}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-8">
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900">{liveCount}</p>
              <p className="text-xs text-slate-500">online tools</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900">4</p>
              <p className="text-xs text-slate-500">categories</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900">100%</p>
              <p className="text-xs text-slate-500">client-side</p>
            </div>
          </div>
        </div>
      </section>

      <AdBanner />

      {categoryOrder.map((cat) => {
        const items = tools.filter((t) => t.category === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat} id={cat} className="scroll-mt-20">
            <div className="mb-4 flex items-baseline justify-between border-b border-slate-200 pb-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <span className="inline-block h-4 w-1 rounded-full bg-brand-600" />
                <Link href={`/en/category/${cat}/`} className="transition hover:text-brand-700">
                  {categoryLabel(cat, "en")}
                </Link>
              </h2>
              <p className="hidden max-w-md text-sm text-slate-500 sm:block">
                {categoryMetaEn[cat].title}
                <Link href={`/en/category/${cat}/`} className="ml-2 text-brand-600 hover:text-brand-700">
                  View all →
                </Link>
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((tool) => (
                <ToolCard key={tool.slug} tool={toolCardData(tool, "en")} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
