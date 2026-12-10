import type { Metadata } from "next";
import Link from "next/link";
import { OsmDownloader } from "@/components/tools/OsmDownloader";
import { osmCategories } from "@/lib/osm-data";
import { absUrl } from "@/lib/site";
import { alternatesFor, chrome, ogBase } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "OSM Data Download — Free OpenStreetMap Category Data",
  description:
    "Download OpenStreetMap (OSM) data by category for free: road network, building footprints, POIs, public transit, water features, land use and parks. Query by administrative region online and export GeoJSON / Shapefile / KML / CSV in native WGS84 coordinates. No signup, processed in your browser.",
  keywords: [
    "osm data download",
    "openstreetmap data",
    "osm roads download",
    "poi data download",
    "building footprints geojson",
    "overpass download",
    "china osm data",
    "gis data download",
  ],
  alternates: alternatesFor("en", "/osm-data/"),
  openGraph: {
    ...ogBase("en", "/osm-data/"),
    title: `OSM Data Download | ${chrome.en.siteName}`,
    description: "OpenStreetMap category data queried online: roads, buildings, POIs, water, land use — GeoJSON / Shapefile / KML / CSV.",
  },
};

export default function EnOsmDataIndex() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "OSM Data Download",
    description: "Query and download OpenStreetMap category data by administrative region, as GeoJSON / Shapefile / KML / CSV",
    url: absUrl("/osm-data/"),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/en/" className="transition hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link href="/en/category/download/" className="transition hover:text-brand-600">Downloads</Link>
        <span>/</span>
        <span className="text-slate-700">OSM Data</span>
      </nav>

      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">OpenStreetMap Category Data Download</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Query OpenStreetMap (OSM) data by administrative region across seven categories: road network, building
          footprints, points of interest, public transit, water features, land use and parks. Data is native WGS84
          (no coordinate offset) and can be downloaded as GeoJSON, Shapefile, KML or CSV — everything processed in
          your browser, no signup. Data © OpenStreetMap contributors (ODbL). Region names are official Chinese names.
        </p>
      </header>

      {/* Category navigation */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
        {osmCategories.map((c) => (
          <Link
            key={c.slug}
            href={`/en/osm-data/${c.slug}/`}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow"
          >
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
              {c.en}
            </p>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">{c.descEn}</p>
          </Link>
        ))}
      </div>

      <OsmDownloader />

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs leading-relaxed text-slate-500">
          Need the administrative boundaries themselves? Go to
          <Link href="/en/boundaries/" className="mx-1 font-medium text-brand-600 hover:text-brand-700">China boundary downloads</Link>
          (province / city / district level, GeoJSON / Shapefile / KML). OSM data layers nicely on top of them.
        </p>
      </div>
    </div>
  );
}
