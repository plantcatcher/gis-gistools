// 工具注册表的英文文案。slug 与 src/lib/tools.ts 一一对应；
// 中文页面继续用 tools.ts 里的字段，英文页面通过这里的 helper 取文案。
import { tools, type Tool, type ToolCategory } from "@/lib/tools";
import type { Lang } from "@/lib/i18n";

export type ToolText = {
  title: string;
  description: string;
  keywords: string[];
};

/** 传给客户端 ToolCard 的精简数据：只含当前语言文案 */
export type ToolCardData = {
  slug: string;
  category: ToolCategory;
  live: boolean;
  title: string;
  description: string;
  /** 独立页面覆盖链接（如行政区划边界 /boundaries/） */
  href?: string;
};

export const toolsEn: Record<string, ToolText> = {
  "coordinate-converter": {
    title: "Coordinate System Converter",
    description:
      "Convert between WGS84, GCJ02 (Mars coordinates) and BD09 (Baidu) instantly, with decimal and DMS input.",
    keywords: [
      "coordinate converter",
      "WGS84 to GCJ02",
      "GCJ02 to WGS84",
      "BD09 converter",
      "Mars coordinates",
      "degrees minutes seconds",
      "GPS coordinates",
    ],
  },
  "distance-calculator": {
    title: "Distance Calculator",
    description:
      "Haversine spherical distance and Vincenty ellipsoidal distance side by side, in meters, kilometers, miles or nautical miles.",
    keywords: ["distance between coordinates", "Haversine", "Vincenty", "geodesic distance", "lat long distance"],
  },
  "area-calculator": {
    title: "Polygon Area Calculator",
    description:
      "Compute the spherical area of a polygon from its latitude/longitude vertices, in m², km², hectares, acres or mu.",
    keywords: ["polygon area", "spherical area", "land area calculator", "area from coordinates", "geodesic area"],
  },
  "utm-converter": {
    title: "UTM Coordinate Converter",
    description:
      "Convert WGS84 latitude/longitude to UTM easting and northing and back, with automatic zone and hemisphere detection.",
    keywords: ["UTM converter", "UTM coordinates", "WGS84 to UTM", "UTM to lat long", "easting northing"],
  },
  buffer: {
    title: "Buffer Generator",
    description:
      "Generate buffers of a given radius around points, lines or polygons in the browser, in meters, kilometers or miles.",
    keywords: ["buffer GeoJSON", "geospatial buffer", "point buffer", "line buffer", "polygon buffer"],
  },
  "geojson-viewer": {
    title: "GeoJSON Viewer",
    description: "Paste or upload GeoJSON and see it on an interactive map right away, with a feature table and export.",
    keywords: ["GeoJSON viewer", "view GeoJSON online", "GeoJSON map", "GeoJSON visualizer", "GeoJSON parser"],
  },
  "shapefile-viewer": {
    title: "Shapefile Viewer",
    description: "Upload a .shp or .zip shapefile, inspect it on a map in your browser and export it as GeoJSON.",
    keywords: ["shapefile viewer", "view shp online", "shapefile to GeoJSON", "open shapefile", "shp parser"],
  },
  "kml-to-geojson": {
    title: "KML to GeoJSON",
    description: "Upload or paste KML and convert it to standard GeoJSON in one click, with preview and download.",
    keywords: ["KML to GeoJSON", "convert KML", "KML converter", "Google Earth to GeoJSON", "KML parser"],
  },
  "gpx-to-geojson": {
    title: "GPX to GeoJSON",
    description: "Turn GPX tracks and waypoints into GeoJSON LineStrings and Points ready for web maps.",
    keywords: ["GPX to GeoJSON", "convert GPX", "GPX track converter", "GPX parser", "GPX viewer"],
  },
  "batch-coordinate-converter": {
    title: "Batch Coordinate Converter",
    description:
      "Upload an Excel or CSV file of coordinates and convert every row between WGS84, GCJ02 and BD09 at once, then download the result as Excel or CSV.",
    keywords: ["batch coordinate conversion", "Excel coordinate converter", "CSV coordinate converter", "bulk WGS84 to GCJ02", "xlsx coordinates"],
  },
  "wkt-converter": {
    title: "WKT to GeoJSON",
    description:
      "Convert WKT (Well-Known Text) to GeoJSON and back, covering Point, LineString, Polygon and the rest of the geometry types.",
    keywords: ["WKT to GeoJSON", "GeoJSON to WKT", "WKT converter", "Well-Known Text", "WKT parser"],
  },
  "topojson-to-geojson": {
    title: "TopoJSON to GeoJSON",
    description: "Paste or upload TopoJSON and convert it to standard GeoJSON with a map preview and download.",
    keywords: ["TopoJSON to GeoJSON", "convert TopoJSON", "TopoJSON converter", "TopoJSON parser"],
  },
  "csv-to-geojson": {
    title: "CSV to GeoJSON",
    description:
      "Turn a CSV with latitude and longitude columns into GeoJSON Point features, with column mapping and map preview.",
    keywords: ["CSV to GeoJSON", "convert CSV coordinates", "Excel to GeoJSON", "CSV points to map"],
  },
  "geojson-export": {
    title: "GeoJSON to KML / GPX / CSV",
    description: "Export GeoJSON to KML for Google Earth, GPX for GPS devices or CSV for spreadsheets — all in the browser.",
    keywords: ["GeoJSON to KML", "GeoJSON to GPX", "GeoJSON to CSV", "export KML", "export GPX"],
  },
  "coordinate-picker": {
    title: "Map Coordinate Picker",
    description:
      "Click anywhere on the map to read the coordinates in WGS84, GCJ02, BD09 and DMS, or type them in by hand.",
    keywords: ["coordinate picker", "get coordinates from map", "click map coordinates", "lat long picker"],
  },
  "geojson-formatter": {
    title: "GeoJSON Formatter & Validator",
    description:
      "Pretty-print, minify and validate GeoJSON, with structural checks, feature counts and bounding boxes.",
    keywords: ["GeoJSON formatter", "GeoJSON validator", "pretty print GeoJSON", "minify GeoJSON", "GeoJSON lint"],
  },
  "geometry-tools": {
    title: "Geometry Tools",
    description:
      "Centroid, bounding box, convex hull, Douglas-Peucker simplification, union and explode — all computed in your browser.",
    keywords: ["geometry tools", "centroid", "convex hull", "Douglas-Peucker", "simplify GeoJSON", "union polygons"],
  },
  "projection-converter": {
    title: "Map Projection Converter",
    description:
      "WGS84 to Web Mercator (EPSG:3857), Gauss-Krüger (CGCS2000) 3° and 6° zones, plus seven-parameter datum transformation.",
    keywords: [
      "projection converter",
      "Web Mercator",
      "EPSG:3857",
      "Gauss-Krüger",
      "CGCS2000",
      "seven parameter transformation",
      "Bursa-Wolf",
    ],
  },
  "geojson-editor": {
    title: "GeoJSON Editor",
    description:
      "Draw points, lines and polygons on a map, edit feature properties, import existing GeoJSON and export it in one click.",
    keywords: ["GeoJSON editor", "draw on map", "edit GeoJSON online", "map annotation", "GeoJSON properties"],
  },
  "geojson-to-shp": {
    title: "GeoJSON to Shapefile",
    description:
      "Paste or upload GeoJSON and download a zipped Shapefile (.shp/.shx/.dbf/.prj) generated entirely in your browser, with UTF-8 attributes that read correctly in QGIS and ArcGIS.",
    keywords: ["GeoJSON to Shapefile", "GeoJSON to SHP", "convert GeoJSON to shp", "shapefile converter", "geojson2shp"],
  },
  "geocode": {
    title: "Geocoding — Address to Coordinates",
    description:
      "Look up longitude/latitude for addresses, one per line for batch queries, with GCJ02 / BD09 conversions and CSV / GeoJSON export. Powered by OpenStreetMap Nominatim, no API key needed.",
    keywords: ["geocoding", "address to coordinates", "address to lat long", "batch geocoding", "geocode addresses online"],
  },
  "reverse-geocode": {
    title: "Reverse Geocoding",
    description:
      "Pick coordinates on a map or enter them manually and look up the full address — country, state, city, district, road, house number — powered by OpenStreetMap Nominatim, no API key needed.",
    keywords: ["reverse geocoding", "coordinates to address", "lat long to address", "what is at these coordinates", "address lookup"],
  },
  "heatmap-generator": {
    title: "Heatmap Generator",
    description:
      "Paste or upload CSV / GeoJSON point data and generate an interactive heatmap in one click, with weight columns, radius and intensity controls, basemap switching and PNG export.",
    keywords: ["heatmap generator", "heat map maker", "create heatmap online", "map heatmap", "csv heatmap"],
  },
  "map-measure": {
    title: "Map Measure — Distance & Area",
    description:
      "Measure distance and area by clicking on an interactive map: total length, perimeter and area in km, miles, mu, hectares or acres, with a share link that restores the measurement.",
    keywords: ["measure distance on map", "map measurement tool", "area measurement", "measure acreage online", "distance measuring tool"],
  },
  "boundary-download": {
    title: "China Boundary Data Download",
    description:
      "Preview and download China administrative boundaries (province / city / district): GeoJSON in GCJ02 or WGS84, Shapefile and KML, with area and perimeter stats.",
    keywords: ["china boundary data", "administrative boundaries download", "china geojson", "province boundary shapefile", "district boundaries"],
  },
  "osm-data-download": {
    title: "OSM Data Download (Roads / Buildings / POI)",
    description:
      "Query OpenStreetMap data by administrative region: roads, building footprints, POIs, water, land use and more, exported as GeoJSON / Shapefile / KML / CSV in native WGS84 coordinates.",
    keywords: ["osm data download", "openstreetmap data", "poi download", "road network data", "building footprints", "overpass download"],
  },
  "osm-poi-download": {
    title: "POI Data Download",
    description:
      "OpenStreetMap points of interest — restaurants, shops, hotels, schools, hospitals — queried by county-level region and exported as GeoJSON / Shapefile / CSV with names and category tags.",
    keywords: ["poi data download", "points of interest", "osm poi", "poi geojson", "amenity data download"],
  },
  "osm-roads-download": {
    title: "Road Network Data Download",
    description:
      "OpenStreetMap road network data from motorways to residential streets, with road class and names, queried by region and exported as GeoJSON / Shapefile.",
    keywords: ["road network download", "roads geojson", "osm roads", "street network shapefile"],
  },
  "osm-buildings-download": {
    title: "Building Footprint Data Download",
    description:
      "OpenStreetMap building footprint polygons with height and levels tags where available, queried by county-level region and exported as GeoJSON / Shapefile / KML.",
    keywords: ["building footprints", "building data download", "osm buildings geojson", "building shapefile"],
  },
};

/** 英文分类名与分类页文案 */
export const categoryLabelsEn: Record<ToolCategory, string> = {
  coord: "Coordinates",
  calc: "Geometry",
  viewer: "Viewers",
  convert: "Converters",
  download: "Downloads",
};

export const categoryMetaEn: Record<ToolCategory, { title: string; description: string; intro: string; keywords: string[] }> = {
  coord: {
    title: "Online Coordinate Conversion Tools",
    description:
      "Free online coordinate converters: WGS84, GCJ02 (Mars coordinates) and BD09 (Baidu) conversion, batch CSV conversion, UTM and Gauss-Krüger projection, seven-parameter datum transformation and a map coordinate picker. Everything runs in your browser.",
    intro:
      "Chinese web maps use three different coordinate systems — WGS84, GCJ02 and BD09 — so GPS data dropped straight onto Amap or Baidu Map lands tens to hundreds of meters off. Surveying and engineering work also needs conversions between latitude/longitude and projected coordinates such as UTM or Gauss-Krüger (CGCS2000). These tools cover all of it.",
    keywords: [
      "coordinate converter",
      "WGS84 to GCJ02",
      "coordinate system conversion",
      "batch coordinate conversion",
      "projection converter",
      "UTM converter",
    ],
  },
  calc: {
    title: "Online Geometry Calculators",
    description:
      "Free online GIS geometry tools: distance between coordinates, polygon area in m², km², hectares or acres, buffers, and centroid, convex hull and simplification operations. Computed in the browser.",
    intro:
      "Measure and process geometry straight from coordinates: the spherical or ellipsoidal distance between two points, the area of a parcel, buffers around points, lines and polygons, or centroid, convex hull, simplify and union on GeoJSON. No desktop GIS install required.",
    keywords: ["distance between coordinates", "area calculator", "buffer analysis", "geometry tools", "GIS calculator"],
  },
  viewer: {
    title: "Online GIS Data Viewers",
    description:
      "Open GeoJSON and Shapefile files online: paste or upload and see them on a map, browse attributes and export. No QGIS or ArcGIS needed.",
    intro:
      "You have a GeoJSON or Shapefile and just want to see what is inside. Paste or upload it to preview the geometry on a map, browse the attribute table and export it as GeoJSON — without installing any desktop GIS software.",
    keywords: ["GeoJSON viewer", "shapefile viewer", "open shp online", "GIS data preview", "map visualization"],
  },
  convert: {
    title: "Online Geospatial Format Converters",
    description:
      "Convert between KML, GPX, TopoJSON, CSV, WKT and GeoJSON online, export GeoJSON to KML, GPX or CSV, format and validate GeoJSON, and draw or edit features on a map.",
    intro:
      "Every tool speaks its own format: Google Earth uses KML, GPS devices record GPX, databases store WKT and web maps prefer GeoJSON or TopoJSON. These converters move your data between them in one step, with a downloadable result.",
    keywords: ["KML to GeoJSON", "GPX to GeoJSON", "GeoJSON to KML", "WKT converter", "format converter", "GeoJSON editor"],
  },
  download: {
    title: "GIS Data Downloads",
    description:
      "Free GIS data downloads: China administrative boundaries at province, city and district level, plus OpenStreetMap data (roads, building footprints, POIs, water, land use and more) in GeoJSON / Shapefile / KML / CSV, queried and previewed online before downloading.",
    intro:
      "Map visualization and spatial analysis often need a clean base dataset. This section offers ready-to-download GIS resources: China administrative boundaries at province, city and district level in GeoJSON / Shapefile / KML, and OpenStreetMap crowdsourced data — query roads, building footprints, points of interest, public transit, water features, land use and parks by administrative region, in native WGS84 coordinates, exported as GeoJSON / Shapefile / KML / CSV.",
    keywords: ["GIS data download", "administrative boundaries download", "osm data download", "poi download", "shapefile download", "geojson download"],
  },
};

/** 按语言取工具文案 */
export function toolText(tool: Tool, lang: Lang): ToolText {
  if (lang === "en") return toolsEn[tool.slug] ?? { title: tool.title, description: tool.description, keywords: tool.keywords };
  return { title: tool.title, description: tool.description, keywords: tool.keywords };
}

export function toolTitle(slug: string, lang: Lang): string {
  const t = tools.find((x) => x.slug === slug);
  return t ? toolText(t, lang).title : slug;
}

export function categoryLabel(cat: ToolCategory, lang: Lang): string {
  return lang === "en" ? categoryLabelsEn[cat] : { coord: "坐标转换", calc: "几何计算", viewer: "在线查看", convert: "格式转换", download: "资料下载" }[cat];
}

/** 传给客户端 ToolCard 的精简数据：只含当前语言文案，避免整份中文注册表被序列化 */
export function toolCardData(tool: Tool, lang: Lang): ToolCardData {
  const text = toolText(tool, lang);
  return {
    slug: tool.slug,
    category: tool.category,
    live: tool.status === "live",
    title: text.title,
    description: text.description,
    href: tool.href,
  };
}
