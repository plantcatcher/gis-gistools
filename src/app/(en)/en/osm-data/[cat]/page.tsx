import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OsmDownloader } from "@/components/tools/OsmDownloader";
import { getOsmCategory, osmCategories, osmLandingAdcodes } from "@/lib/osm-data";
import { getBoundaryNode } from "@/lib/boundaries-data";
import { absUrl } from "@/lib/site";
import { alternatesFor, chrome, ogBase } from "@/lib/i18n";

export const dynamic = "force-static";

export function generateStaticParams() {
  return osmCategories.map((c) => ({ cat: c.slug }));
}

const catKeywordEn: Record<string, string[]> = {
  roads: ["osm road data", "road network download", "roads geojson", "street network shapefile"],
  buildings: ["building footprints", "building data download", "osm buildings geojson"],
  poi: ["poi data download", "points of interest geojson", "osm poi china", "amenity data"],
  water: ["water features download", "river data geojson", "lakes shapefile", "waterways osm"],
  landuse: ["land use data", "landuse geojson download", "zoning data osm"],
  transit: ["metro data download", "bus stops geojson", "public transit osm", "railway data"],
  parks: ["parks data download", "green space geojson", "osm parks"],
};

export function generateMetadata({ params }: { params: { cat: string } }): Metadata {
  const cat = getOsmCategory(params.cat);
  if (!cat) return {};
  const title = `OSM ${cat.en} Data Download`;
  const description = `Download OpenStreetMap ${cat.en.toLowerCase()} data for free: ${cat.descEn} Query by administrative region online and export GeoJSON / Shapefile / KML / CSV in native WGS84 coordinates.`;
  return {
    title,
    description,
    keywords: [...(catKeywordEn[cat.slug] ?? []), "osm data download", "openstreetmap", "gis data"],
    alternates: alternatesFor("en", `/osm-data/${cat.slug}/`),
    openGraph: { ...ogBase("en", `/osm-data/${cat.slug}/`), title: `${title} | ${chrome.en.siteName}`, description },
  };
}

export default function EnOsmCategoryPage({ params }: { params: { cat: string } }) {
  const cat = getOsmCategory(params.cat);
  if (!cat) notFound();

  const regions = osmLandingAdcodes()
    .map((a) => getBoundaryNode(a))
    .filter((n): n is NonNullable<typeof n> => !!n)
    .sort((a, b) => a.a - b.a);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `OpenStreetMap ${cat.en} data`,
    description: cat.descEn,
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
        <Link href="/en/" className="transition hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link href="/en/category/download/" className="transition hover:text-brand-600">Downloads</Link>
        <span>/</span>
        <Link href="/en/osm-data/" className="transition hover:text-brand-600">OSM Data</Link>
        <span>/</span>
        <span className="text-slate-700">{cat.en}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">OSM {cat.en} Data Download</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          {cat.descEn} Data comes from the OpenStreetMap crowdsourced project (ODbL license) in native WGS84
          coordinates. Pick a region, run the query, and download GeoJSON / Shapefile / KML / CSV.
          {cat.maxAreaKm2 <= 4000 && ` Due to public query service limits, this category is restricted to areas under ${cat.maxAreaKm2.toLocaleString()} km² (roughly county-level).`}
        </p>
      </header>

      {/* Category switcher */}
      <div className="flex flex-wrap gap-1.5">
        {osmCategories.map((c) => (
          <Link
            key={c.slug}
            href={`/en/osm-data/${c.slug}/`}
            className={
              "rounded-lg border px-3 py-1.5 text-sm transition " +
              (c.slug === cat.slug
                ? "border-brand-500 bg-brand-50 font-medium text-brand-700"
                : "border-slate-200 bg-white text-slate-600 hover:border-brand-300")
            }
          >
            {c.en}
          </Link>
        ))}
      </div>

      <OsmDownloader fixedCategory={cat.slug} />

      {/* Region deep links */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-800">{cat.en} data by region</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {regions.map((r) => (
            <Link
              key={r.a}
              href={`/en/osm-data/${cat.slug}/${r.a}/`}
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
