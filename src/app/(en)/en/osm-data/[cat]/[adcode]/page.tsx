import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OsmDownloader } from "@/components/tools/OsmDownloader";
import { getOsmCategory, osmCategories, osmLandingAdcodes } from "@/lib/osm-data";
import { breadcrumbNodes, childNodes, getBoundaryNode } from "@/lib/boundaries-data";
import { absUrl } from "@/lib/site";
import { alternatesFor, chrome, ogBase } from "@/lib/i18n";

export const dynamic = "force-static";

export function generateStaticParams() {
  const adcodes = osmLandingAdcodes();
  return osmCategories.flatMap((c) =>
    adcodes.map((a) => ({ cat: c.slug, adcode: String(a) }))
  );
}

const catKwEn: Record<string, string> = {
  roads: "road network data",
  buildings: "building footprint data",
  poi: "POI data",
  water: "water feature data",
  landuse: "land use data",
  transit: "public transit data",
  parks: "parks and green space data",
};

export function generateMetadata({ params }: { params: { cat: string; adcode: string } }): Metadata {
  const cat = getOsmCategory(params.cat);
  const node = getBoundaryNode(Number(params.adcode));
  if (!cat || !node) return {};
  const title = `${node.n} OSM ${cat.en} Data Download`;
  const description = `Download ${catKwEn[cat.slug] ?? cat.en} for ${node.n} from OpenStreetMap: query online and export GeoJSON / Shapefile / KML / CSV in native WGS84 coordinates. Free, browser-based, no signup.`;
  return {
    title,
    description,
    keywords: [
      `${node.n} ${catKwEn[cat.slug] ?? cat.en}`,
      `${node.n} osm data`,
      `${node.n} geojson download`,
      "openstreetmap data download",
    ],
    alternates: alternatesFor("en", `/osm-data/${cat.slug}/${node.a}/`),
    openGraph: {
      ...ogBase("en", `/osm-data/${cat.slug}/${node.a}/`),
      title: `${title} | ${chrome.en.siteName}`,
      description,
    },
  };
}

export default function EnOsmCategoryRegionPage({ params }: { params: { cat: string; adcode: string } }) {
  const cat = getOsmCategory(params.cat);
  const node = getBoundaryNode(Number(params.adcode));
  if (!cat || !node) notFound();
  if (!osmLandingAdcodes().includes(node.a)) notFound();

  const crumbs = breadcrumbNodes(node.a);
  const parentChain = crumbs.filter((c) => c.a !== node.a);
  const children = childNodes(node.a).sort((a, b) => a.a - b.a);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${node.n} ${cat.en} data (OpenStreetMap)`,
    description: `${cat.en} data for ${node.n}, queried online and downloadable as GeoJSON / Shapefile / KML / CSV`,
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
        <Link href="/en/" className="transition hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link href="/en/category/download/" className="transition hover:text-brand-600">Downloads</Link>
        <span>/</span>
        <Link href="/en/osm-data/" className="transition hover:text-brand-600">OSM Data</Link>
        <span>/</span>
        <Link href={`/en/osm-data/${cat.slug}/`} className="transition hover:text-brand-600">{cat.en}</Link>
        {parentChain
          .filter((c) => c.a !== 100000)
          .map((c) => (
            <span key={c.a} className="flex items-center gap-1.5">
              <span>/</span>
              <Link href={`/en/osm-data/${cat.slug}/${c.a}/`} className="transition hover:text-brand-600">
                {c.n}
              </Link>
            </span>
          ))}
        <span>/</span>
        <span className="text-slate-700">{node.n}</span>
      </nav>

      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{node.n} {cat.en} Data Download</h1>
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">OpenStreetMap</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">WGS84 · ODbL</span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          {cat.en} data for {node.n} ({cat.descEn}) comes from the OpenStreetMap crowdsourced project.
          Run the query below to fetch the latest data, then download GeoJSON / Shapefile / KML / CSV.
          If the area is too large, pick one of the subdivisions instead.
        </p>
      </header>

      <OsmDownloader initialAdcode={node.a} fixedCategory={cat.slug} />

      {/* Subdivisions */}
      {children.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-800">Subdivisions of {node.n}</h2>
          <p className="mb-3 text-xs text-slate-500">Large areas often time out — pick one of these county-level subdivisions in the second region dropdown above instead:</p>
          <div className="flex flex-wrap gap-1.5">
            {children.map((c) => (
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
