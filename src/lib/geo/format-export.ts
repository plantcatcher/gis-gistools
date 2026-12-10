// GeoJSON → KML / GPX / CSV 反向格式转换（纯字符串模板，无第三方依赖）
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { geometryToWkt } from "./wkt";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function xmlVal(v: unknown): string {
  if (v === null || v === undefined) return "";
  return esc(String(v));
}

function coordsToKml(coords: number[]): string {
  // KML: lng,lat,alt
  return `${coords[0]},${coords[1]},${coords[2] ?? 0}`;
}

function ringToKml(ring: number[][]): string {
  return ring.map(coordsToKml).join(" ");
}

function geomToKmlPlacemark(geom: Geometry, props: Record<string, unknown>): string {
  let body = "";
  const name = props["name"] != null ? xmlVal(String(props["name"])) : "";
  switch (geom.type) {
    case "Point":
      body = `<Point><coordinates>${coordsToKml(geom.coordinates as number[])}</coordinates></Point>`;
      break;
    case "MultiPoint":
      body = `<MultiGeometry>${(geom.coordinates as number[][])
        .map((c) => `<Point><coordinates>${coordsToKml(c)}</coordinates></Point>`)
        .join("")}</MultiGeometry>`;
      break;
    case "LineString":
      body = `<LineString><coordinates>${ringToKml(geom.coordinates as number[][])}</coordinates></LineString>`;
      break;
    case "MultiLineString":
      body = `<MultiGeometry>${(geom.coordinates as number[][][])
        .map((l) => `<LineString><coordinates>${ringToKml(l)}</coordinates></LineString>`)
        .join("")}</MultiGeometry>`;
      break;
    case "Polygon":
      body = `<Polygon><outerBoundaryIs><LinearRing><coordinates>${ringToKml(
        (geom.coordinates as number[][][])[0]
      )}</coordinates></LinearRing></outerBoundaryIs>${(
        geom.coordinates as number[][][]
      )
        .slice(1)
        .map(
          (r) =>
            `<innerBoundaryIs><LinearRing><coordinates>${ringToKml(
              r
            )}</coordinates></LinearRing></innerBoundaryIs>`
        )
        .join("")}</Polygon>`;
      break;
    case "MultiPolygon":
      body = `<MultiGeometry>${(geom.coordinates as number[][][][])
        .map((poly) => {
          const outer = ringToKml(poly[0]);
          const inners = poly
            .slice(1)
            .map(
              (r) =>
                `<innerBoundaryIs><LinearRing><coordinates>${ringToKml(
                  r
                )}</coordinates></LinearRing></innerBoundaryIs>`
            )
            .join("");
          return `<Polygon><outerBoundaryIs><LinearRing><coordinates>${outer}</coordinates></LinearRing></outerBoundaryIs>${inners}</Polygon>`;
        })
        .join("")}</MultiGeometry>`;
      break;
    default:
      return "";
  }
  const extended =
    Object.keys(props).length > 0
      ? `<ExtendedData>${Object.entries(props)
          .map(
            ([k, v]) =>
              `<Data name="${esc(k)}"><value>${xmlVal(v)}</value></Data>`
          )
          .join("")}</ExtendedData>`
      : "";
  return `<Placemark>${name ? `<name>${name}</name>` : ""}${body}${extended}</Placemark>`;
}

/** GeoJSON FeatureCollection → KML 字符串 */
export function geojsonToKml(fc: FeatureCollection): string {
  const placemarks = fc.features
    .filter((f) => f.geometry)
    .map((f) => geomToKmlPlacemark(f.geometry as Geometry, (f.properties as Record<string, unknown>) ?? {}))
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
${placemarks}
  </Document>
</kml>`;
}

function coordsToGpx(c: number[]): string {
  const ele = c[2] != null ? `<ele>${c[2]}</ele>` : "";
  return `        <trkpt lat="${c[1]}" lon="${c[0]}">${ele}</trkpt>`;
}

function geomToGpx(geom: Geometry, props: Record<string, unknown>): string {
  const name = props["name"] != null ? xmlVal(String(props["name"])) : "";
  const nameTag = name ? `><name>${name}</name>` : "";
  switch (geom.type) {
    case "Point":
      return `  <wpt lat="${(geom.coordinates as number[])[1]}" lon="${
        (geom.coordinates as number[])[0]
      }">${name ? `<name>${name}</name>` : ""}${
        (geom.coordinates as number[])[2] != null
          ? `<ele>${(geom.coordinates as number[])[2]}</ele>`
          : ""
      }</wpt>`;
    case "MultiPoint":
      return (geom.coordinates as number[][])
        .map((c) => `  <wpt lat="${c[1]}" lon="${c[0]}">${c[2] != null ? `<ele>${c[2]}</ele>` : ""}</wpt>`)
        .join("\n");
    case "LineString":
      return `  <trk${nameTag}><trkseg>${(geom.coordinates as number[][])
        .map(coordsToGpx)
        .join("\n")}</trkseg></trk>`;
    case "MultiLineString":
      return (geom.coordinates as number[][][])
        .map(
          (l) =>
            `  <trk${nameTag}><trkseg>${l.map(coordsToGpx).join("\n")}</trkseg></trk>`
        )
        .join("\n");
    case "Polygon":
      return `  <trk${nameTag}><trkseg>${(
        geom.coordinates as number[][][]
      )
        .flat()
        .map(coordsToGpx)
        .join("\n")}</trkseg></trk>`;
    case "MultiPolygon":
      return (geom.coordinates as number[][][][])
        .map(
          (poly) =>
            `  <trk${nameTag}><trkseg>${poly
              .flat()
              .map(coordsToGpx)
              .join("\n")}</trkseg></trk>`
        )
        .join("\n");
    default:
      return "";
  }
}

/** GeoJSON FeatureCollection → GPX 字符串 */
export function geojsonToGpx(fc: FeatureCollection): string {
  const body = fc.features
    .filter((f) => f.geometry)
    .map((f) => geomToGpx(f.geometry as Geometry, (f.properties as Record<string, unknown>) ?? {}))
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="GIS工具箱" xmlns="http://www.topografix.com/GPX/1/1">
${body}
</gpx>`;
}

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** GeoJSON FeatureCollection → CSV 字符串（含 lng/lat、wkt 与属性列） */
export function geojsonToCsv(fc: FeatureCollection): string {
  // 固定列名；属性里若同名（如 OSM 的 id），改用 `<列名>_value`，避免表头重复
  const reserved = ["id", "geometry_type", "lng", "lat", "wkt"];
  const propKeys = new Set<string>();
  fc.features.forEach((f) => {
    if (f.properties) Object.keys(f.properties).forEach((k) => propKeys.add(k));
  });
  const nameOf = new Map<string, string>();
  const used = new Set(reserved);
  for (const k of Array.from(propKeys)) {
    let name = reserved.includes(k) ? `${k}_value` : k;
    while (used.has(name)) name = `${name}_`;
    used.add(name);
    nameOf.set(k, name);
  }
  const keys = Array.from(propKeys);
  const headers = [...reserved, ...keys.map((k) => nameOf.get(k) as string)];
  const rows = fc.features.map((f: Feature, i) => {
    const g = f.geometry;
    const lng = g?.type === "Point" ? (g.coordinates as number[])[0] : "";
    const lat = g?.type === "Point" ? (g.coordinates as number[])[1] : "";
    const wkt = g ? geometryToWkt(g) : "";
    const props = (f.properties as Record<string, unknown>) ?? {};
    return [
      i,
      g?.type ?? "",
      lng,
      lat,
      wkt,
      ...keys.map((k) => props[k]),
    ];
  });
  return [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
}
