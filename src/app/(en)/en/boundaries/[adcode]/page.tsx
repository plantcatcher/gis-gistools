import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { boundaryNodes, getBoundaryNode, breadcrumbNodes, childNodes } from "@/lib/boundaries-data";
import { BoundaryViewer } from "@/components/tools/BoundaryViewer";
import { alternatesFor, chrome, ogBase, urlFor } from "@/lib/i18n";

export const dynamic = "force-static";

// 为每个区划生成静态页面（与中文站一致的长尾落地页）
export function generateStaticParams() {
  return boundaryNodes.map((n) => ({ adcode: String(n.a) }));
}

const levelLabelEn: Record<string, string> = {
  country: "national",
  province: "province-level",
  city: "prefecture-level",
  district: "county-level",
};

export function generateMetadata({ params }: { params: { adcode: string } }): Metadata {
  const node = getBoundaryNode(Number(params.adcode));
  if (!node) return {};
  const level = levelLabelEn[node.l] ?? "";
  const isCountry = node.l === "country";
  const title = isCountry
    ? "China Administrative Boundary Data Download"
    : `${node.n} Boundary Data Download (GeoJSON / Shapefile / KML)`;
  const description = isCountry
    ? "Free download of China's national administrative boundary as GeoJSON / Shapefile / KML, in GCJ02 and WGS84 coordinates, with online preview, area and perimeter stats. Processed in your browser, no sign-up."
    : `Free download of the ${level} administrative boundary of ${node.n} (adcode ${node.a}): GeoJSON (GCJ02 / WGS84), Shapefile and KML, with online map preview and area / perimeter stats. Processed in your browser — ready for QGIS / ArcGIS / web mapping.`;
  return {
    title,
    description,
    keywords: [
      `${node.n} boundary`,
      `${node.n} geojson`,
      `${node.n} shapefile`,
      "china administrative boundaries",
      `${level} boundary data`,
      "boundary download",
    ],
    alternates: alternatesFor("en", `/boundaries/${node.a}/`),
    openGraph: { ...ogBase("en", `/boundaries/${node.a}/`), title: `${title} | ${chrome.en.siteName}`, description },
  };
}

export default function EnBoundaryPage({ params }: { params: { adcode: string } }) {
  const adcode = Number(params.adcode);
  const node = getBoundaryNode(adcode);
  if (!node) notFound();

  const crumbs = breadcrumbNodes(adcode);
  const children = childNodes(adcode).sort((a, b) => a.a - b.a);
  const parentChain = crumbs.filter((c) => c.a !== adcode);
  const level = levelLabelEn[node.l] ?? "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${node.n} administrative boundary data`,
    description: `${level} administrative boundary of ${node.n}, downloadable as GeoJSON / Shapefile / KML`,
    url: urlFor("en", `/boundaries/${node.a}/`),
    license: "https://www.amap.com/",
    inLanguage: "en",
    spatialCoverage: { "@type": "Place", name: node.n },
    distribution: [
      { "@type": "DataDownload", encodingFormat: "application/geo+json" },
      { "@type": "DataDownload", encodingFormat: "application/zip" },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <Link href="/en/" className="transition hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link href="/en/category/download/" className="transition hover:text-brand-600">Downloads</Link>
        <span>/</span>
        <Link href="/en/boundaries/" className="transition hover:text-brand-600">Boundaries</Link>
        {parentChain
          .filter((c) => c.a !== 100000)
          .map((c) => (
            <span key={c.a} className="flex items-center gap-1.5">
              <span>/</span>
              <Link href={`/en/boundaries/${c.a}/`} className="transition hover:text-brand-600">
                {c.n}
              </Link>
            </span>
          ))}
        <span>/</span>
        <span className="text-slate-700">{node.n}</span>
      </nav>

      {/* Header */}
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{node.n} boundary data</h1>
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
            {level} division
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
            adcode {node.a}
          </span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Online preview and download of the {level} administrative boundary of {node.n}: GeoJSON (GCJ02 / WGS84),
          Shapefile and KML. Sourced from Amap administrative divisions, simplified, converted in your browser — no
          sign-up needed.
        </p>
      </header>

      {/* Viewer */}
      <BoundaryViewer adcode={node.a} name={node.n} />

      {/* Subdivisions */}
      {children.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-800">
            {children.length} subdivisions of {node.n}
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {children.map((c) => (
              <Link
                key={c.a}
                href={`/en/boundaries/${c.a}/`}
                className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700 hover:shadow"
              >
                {c.n}
              </Link>
            ))}
          </div>
        </div>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
