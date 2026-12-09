// 更新日志英文文案，与 changelog.ts 一一对应（version 相同）
import type { ChangelogEntry } from "@/lib/changelog";

export const changelogEn: ChangelogEntry[] = [
  {
    version: "1.9.0",
    date: "2026-12-09",
    type: "feature",
    title: "Phase 10: Geocoding and heatmap generator",
    items: [
      "New “Geocoding — Address to Coordinates” tool: batch geocoding (one address per line) powered by OpenStreetMap Nominatim with no API key, results include GCJ02 / BD09 conversion columns and download as CSV / GeoJSON",
      "New “Heatmap Generator”: paste or upload CSV / GeoJSON point data to build an interactive heatmap in one click — GPU rendering handles hundreds of thousands of points, with weight columns, radius / intensity / opacity controls, OSM / Amap basemap switching and PNG export",
    ],
  },
  {
    version: "1.8.0",
    date: "2026-12-09",
    type: "feature",
    title: "Phase 9: Administrative boundary downloads and reverse geocoding",
    items: [
      "New “Administrative Boundaries” data section: free downloads of 3000+ province / prefecture / county level boundaries of China, in GeoJSON (GCJ02 / WGS84), Shapefile and KML",
      "A dedicated page per division: online map preview (Amap basemap with zero offset by default), automatic area and perimeter calculation, breadcrumbs and subdivision navigation — data sourced from Amap administrative divisions",
      "New “Reverse Geocoding” tool: enter coordinates or pick them on the map to look up the full address, powered by OpenStreetMap Nominatim with no API key, with per-level address breakdown and one-click copy",
    ],
  },
  {
    version: "1.7.0",
    date: "2026-12-09",
    type: "feature",
    title: "Phase 8: Excel batch conversion, GeoJSON to SHP, map measuring and share links",
    items: [
      "“Batch Coordinate Converter” now supports Excel: upload .xlsx / .xls files directly (first worksheet is read) and download results as Excel or CSV",
      "New “GeoJSON to Shapefile” tool: generates .shp/.shx/.dbf/.prj in the browser as a zip download, UTF-8 attributes read correctly in QGIS / ArcGIS",
      "New “Map Measure — Distance & Area” tool: measure distances point by point or enclose areas on the map, with mu / hectare / mile units and per-segment readout — double-click to finish",
      "New “Copy share link”: the inputs of the coordinate converter, distance calculator, area calculator, coordinate picker and map measure tools are encoded into the URL hash, so opening the link restores the exact state — no data touches a server",
    ],
  },
  {
    version: "1.6.0",
    date: "2026-08-07",
    type: "feature",
    title: "Phase 7: Site-wide basemap switching (new Amap basemap for China)",
    items: [
      "All 11 map-based tools now have a basemap switcher: toggle between the OSM/CARTO global basemap and the Amap basemap for China from the corner of the map",
      "New Amap basemap (GCJ02 coordinates): reliable access within China with no API key, solving cases where OSM tiles fail to load there",
      "When switching basemaps, vector features are automatically reprojected to the target coordinate system so WGS84 features no longer sit hundreds of meters off on the GCJ02 Amap basemap",
      "Features drawn in the GeoJSON editor and imported files are always stored as standard WGS84 — exported GeoJSON is unaffected by the active basemap",
      "The basemap switcher is now a shared BasemapSwitcher component, so every map tool benefits from a single update",
    ],
  },
  {
    version: "1.5.0",
    date: "2026-08-03",
    type: "feature",
    title: "Phase 6: GeoJSON drawing editor and basemap improvements",
    items: [
      "New “GeoJSON Editor”: draw points / lines / polygons on an interactive map, edit feature properties (name and custom fields), import existing GeoJSON and export in one click",
      "Added CARTO dark tiles as a fallback basemap source — automatic failover when OpenStreetMap tiles are rate-limited, improving availability under heavy traffic",
      "Map styles unified into a shared basemap module across the site for easier maintenance and extension",
    ],
  },
  {
    version: "1.4.0",
    date: "2026-08-03",
    type: "feature",
    title: "Phase 5: Six format and coordinate tools go live",
    items: [
      "New reverse conversion “GeoJSON to KML / GPX / CSV”, rounding out format conversion both ways",
      "New “Map Coordinate Picker”: click the map to read coordinates in WGS84 / GCJ02 / BD09 and DMS at once",
      "New “GeoJSON Formatter & Validator”: pretty-print, minify and validate structure (types, coordinate ranges, polygon ring closure)",
      "New “Geometry Tools”: centroid, bounding box, convex hull, Douglas-Peucker simplification and union",
      "New “Buffer Generator”: generate buffers of a given radius around points / lines / polygons (completing the earlier placeholder)",
      "New “Map Projection Converter”: Web Mercator (EPSG:3857), Gauss-Krüger (CGCS2000) and Bursa-Wolf seven-parameter datum transformation",
    ],
  },
  {
    version: "1.3.0",
    date: "2026-07-31",
    type: "feature",
    title: "Blog posts and changelog added",
    items: [
      "New “Blog” section with 12 technical articles explaining the principles and usage of each tool",
      "New “Changelog” page recording every release",
      "“Blog” and “Changelog” entries added to the navigation",
      "The site domain is now live: gistools.planetgis.cn",
      "Footer now includes copyright attribution and external links",
    ],
  },
  {
    version: "1.2.0",
    date: "2026-07-31",
    type: "feature",
    title: "Phase 4: Growth tools go live",
    items: [
      "New “Batch Coordinate Converter”: upload CSV files in bulk and convert between WGS84 / GCJ02 / BD09 in one click",
      "New “WKT to GeoJSON” converter: bidirectional conversion across 7 geometry types",
      "New “TopoJSON to GeoJSON” converter: multiple object selection with map preview",
      "New “CSV to GeoJSON” converter: automatic longitude / latitude column detection, all attribute fields preserved",
      "Custom-built WKT parser (src/lib/geo/wkt.ts) with zero third-party dependencies",
    ],
  },
  {
    version: "1.1.0",
    date: "2026-07-31",
    type: "feature",
    title: "Phase 3: High-impact SEO tools go live",
    items: [
      "New “GeoJSON Viewer”: paste or upload GeoJSON for map visualization with an attribute table",
      "New “Shapefile Viewer”: upload .shp / .zip, parse in the browser and export as GeoJSON",
      "New “KML to GeoJSON”: paste or upload KML, convert in one click with map preview",
      "New “GPX to GeoJSON”: turn GPX track files into LineStrings ready for further development",
      "Introduced a shared MapLibre GL JS map component with automatic Point / LineString / Polygon rendering",
    ],
  },
  {
    version: "1.0.0",
    date: "2026-07-31",
    type: "release",
    title: "Initial release",
    items: [
      "“Coordinate System Converter” launched: WGS84 / GCJ02 / BD09 conversion with DMS support",
      "“Distance Calculator” launched: Haversine spherical distance plus Vincenty ellipsoidal distance",
      "“Polygon Area Calculator” launched: spherical polygon area with mu / hectare / acre conversion",
      "“UTM Coordinate Converter” launched: bidirectional conversion between WGS84 lat/long and UTM",
      "Custom coordinate conversion algorithms verified against authoritative coordtransform test vectors, matching to 1e-9 precision",
      "Built on Next.js 14 static export — all computation runs in the browser at zero server cost",
    ],
  },
];
