import type { Metadata } from "next";
import Link from "next/link";
import { boundaryNodes } from "@/lib/boundaries-data";
import { alternatesFor, chrome, ogBase } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "China Administrative Boundary Data Download",
  description:
    "Free download of China administrative boundaries: province, city and district level boundaries as GeoJSON / Shapefile / KML, in both GCJ02 and WGS84 coordinates, with online map preview and area / perimeter stats.",
  keywords: [
    "china boundary data",
    "administrative boundaries download",
    "china geojson",
    "province boundary shapefile",
    "district boundaries",
    "china kml boundary",
  ],
  alternates: alternatesFor("en", "/boundaries/"),
  openGraph: {
    ...ogBase("en", "/boundaries/"),
    title: `China Administrative Boundary Data Download | ${chrome.en.siteName}`,
    description:
      "Province, city and district level boundaries of China as GeoJSON / Shapefile / KML, in GCJ02 and WGS84 coordinates.",
  },
};

export default function EnBoundariesIndex() {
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
        <Link href="/en/" className="transition hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link href="/en/category/download/" className="transition hover:text-brand-600">Downloads</Link>
        <span>/</span>
        <span className="text-slate-700">Boundaries</span>
      </nav>

      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">China Administrative Boundary Data Download</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Boundary data for {counts.province} province-level, {counts.city} prefecture-level and {counts.district}{" "}
          county-level divisions of China, with online preview and downloads as GeoJSON (GCJ02 / WGS84), Shapefile and
          KML. Sourced from Amap administrative divisions and simplified for web use — ideal for visualization and web
          development. Region names are official Chinese names.
        </p>
      </header>

      {/* Whole country */}
      <Link
        href="/en/boundaries/100000/"
        className="flex items-center justify-between rounded-xl border border-brand-300 bg-brand-50 p-5 shadow-sm transition hover:border-brand-400 hover:shadow-md"
      >
        <div>
          <h2 className="font-semibold text-brand-800">China — national boundary (中华人民共和国)</h2>
          <p className="mt-1 text-xs text-brand-600">Includes all province-level subdivisions · adcode 100000</p>
        </div>
        <span className="text-brand-400">→</span>
      </Link>

      {/* Province list */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-800">Province-level divisions</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {provinces.map((p) => (
            <Link
              key={p.a}
              href={`/en/boundaries/${p.a}/`}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700 hover:shadow"
            >
              {p.n}
              {p.cn > 0 && <span className="ml-1.5 text-xs font-normal text-slate-400">{p.cn} sub</span>}
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs leading-relaxed text-slate-500">
          About the data: boundaries come from Amap (Gaode) administrative division data in GCJ02 coordinates and have
          been simplified. Each division page offers GeoJSON downloads in both GCJ02 and WGS84, plus Shapefile and KML.
          Suitable for map visualization, region filtering and web development — not survey-grade; refer to official
          standard maps for authoritative boundaries.
        </p>
      </div>
    </div>
  );
}
