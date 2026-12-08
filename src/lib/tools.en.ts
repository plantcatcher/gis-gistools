// 英文工具页正文：FAQ 与使用说明。
// guide 段落支持行内标记：`code` 与 **bold**，由 ToolPageLayout 的 renderGuide 渲染。
import type { Faq } from "@/components/ToolPageLayout";

export type EnContent = {
  faqs: Faq[];
  guide: string[];
};

export const toolContentEn: Record<string, EnContent> = {
  "coordinate-converter": {
    faqs: [
      {
        q: "What is the difference between WGS84, GCJ02 and BD09?",
        a: "WGS84 is the global geodetic datum used by GPS. GCJ02 (the \"Mars coordinate system\") is a deliberately offset variant that Chinese surveying regulations require for online maps such as Amap, Tencent Maps and Google Maps in China. BD09 is Baidu's own additional offset applied on top of GCJ02 and is used only by Baidu Maps.",
      },
      {
        q: "Why are my GPS coordinates off by a few hundred meters on a Chinese map?",
        a: "GPS devices output WGS84, while Chinese map providers serve GCJ02 or BD09 tiles. The offset between them is non-linear and typically 50–500 m, so plotting raw GPS coordinates lands in the wrong place. Convert first and the marker lines up.",
      },
      {
        q: "How accurate is the conversion?",
        a: "WGS84↔GCJ02 uses the standard encryption formula, and GCJ02→WGS84 uses iterative inverse solving that converges to centimeter level. BD09↔GCJ02 uses Baidu's official offset formula. Any remaining error comes from the precision of the original coordinates.",
      },
      {
        q: "Is my data uploaded anywhere?",
        a: "No. All conversions run in your browser; coordinates never leave your device.",
      },
    ],
    guide: [
      "Pick the coordinate system your input belongs to (WGS84 / GCJ02 / BD09) and the other two results update as you type. Both decimal input (e.g. `116.404, 39.915`) and degrees-minutes-seconds (e.g. `116°24'14.4\"E`) are supported, and every result can be copied with one click.",
      "Typical uses: converting WGS84 from a GPS device to GCJ02 so it lines up on Amap, or turning BD09 coordinates picked from Baidu Maps back into WGS84 for a GIS system.",
    ],
  },

  "distance-calculator": {
    faqs: [
      {
        q: "Haversine or Vincenty — what is the difference?",
        a: "Haversine treats the Earth as a perfect sphere: it is fast but carries roughly 0.3% error. Vincenty uses the WGS84 ellipsoid and reaches sub-millimeter accuracy, which is what you want for precise measurement.",
      },
      {
        q: "Why do the two results differ slightly?",
        a: "The Earth is an ellipsoid, not a sphere — the equatorial radius is larger than the polar radius. Haversine ignores that flattening by using a mean radius; Vincenty accounts for it. Differences of a few hundred meters over long distances are expected.",
      },
      {
        q: "Which units are supported?",
        a: "Meters, kilometers, miles and nautical miles, converted live.",
      },
      {
        q: "Is my data uploaded?",
        a: "No. Everything is computed in your browser.",
      },
    ],
    guide: [
      "Enter the latitude and longitude of two points in WGS84. The tool reports the Haversine spherical distance and the Vincenty ellipsoidal distance side by side, and you can switch between meters, kilometers, miles and nautical miles. Vincenty is based on WGS84 ellipsoid parameters and is accurate to better than 1 mm.",
    ],
  },

  "area-calculator": {
    faqs: [
      {
        q: "How is the area computed?",
        a: "The tool uses the spherical polygon area formula based on spherical excess: your latitude/longitude vertices are closed into a polygon on the sphere and the enclosed area is integrated using the mean Earth radius of 6,371,008.8 m.",
      },
      {
        q: "Is the result accurate?",
        a: "The spherical formula is more than sufficient for parcels, administrative areas and other macro-scale estimates. For cadastral-level precision, use an ellipsoidal area algorithm instead.",
      },
      {
        q: "Does the vertex order matter?",
        a: "Vertices should be listed clockwise or counter-clockwise; the first and last point are joined automatically. A scrambled order creates self-intersections and can make the result wrong.",
      },
      {
        q: "Which area units are available?",
        a: "Square meters, square kilometers, hectares, acres and mu (a Chinese land unit equal to about 666.7 m²), converted live.",
      },
    ],
    guide: [
      "Enter the latitude and longitude (WGS84) of each polygon vertex — at least three points. Vertices are joined in order into a closed polygon, with the first and last point connected automatically. Add or remove vertices at any time; the area updates live. Five units are supported: m², km², mu, hectares and acres.",
    ],
  },

  "utm-converter": {
    faqs: [
      {
        q: "What is the UTM coordinate system?",
        a: "Universal Transverse Mercator divides the globe into 60 longitudinal zones of 6° each and projects each zone onto a plane with a transverse Mercator projection. Every zone has its own coordinate system centered on a central meridian, measured in meters.",
      },
      {
        q: "How do I find the UTM zone?",
        a: "Zone = floor((longitude + 180) / 6) + 1. Beijing at 116.4°E, for example, falls in zone 50. The tool derives the zone from your longitude automatically; for the reverse direction you enter it yourself.",
      },
      {
        q: "How accurate is it?",
        a: "The implementation follows Snyder's standard formulas (USGS Map Projections) and agrees with proj4 to better than 1 cm. UTM is valid between 80°S and 84°N.",
      },
      {
        q: "What are easting and northing?",
        a: "Easting is the east–west coordinate, with 500,000 m at the central meridian to avoid negative values. Northing is the north–south coordinate: 0 m at the equator in the northern hemisphere, plus a 10,000,000 m false northing in the southern hemisphere.",
      },
    ],
    guide: [
      "The converter works both ways. **Latitude/longitude → UTM** takes WGS84 coordinates, computes the zone and returns easting and northing. **UTM → latitude/longitude** takes zone, hemisphere, easting and northing and returns WGS84 coordinates. The math follows Snyder's standard formulas and is accurate to better than 1 cm.",
    ],
  },

  buffer: {
    faqs: [
      {
        q: "How accurate is the buffer?",
        a: "Buffers are computed on the client with a geodesic algorithm and approximate each arc with 16 segments, which is plenty for everyday GIS work. For very large radii or highly curved shapes, consider a finer segmentation.",
      },
      {
        q: "Which distance units are supported?",
        a: "Meters, kilometers and miles. \"1000 m\" and \"1 km\" give the same result. The output is a GeoJSON polygon you can preview on the map or download.",
      },
      {
        q: "Will large datasets be slow?",
        a: "Calculation happens locally and small inputs are near-instant. With tens of thousands of vertices or many features the browser may take a few seconds — simplify the geometry first if that becomes a problem.",
      },
    ],
    guide: [
      "Paste or upload GeoJSON geometry (point, line or polygon), set the buffer radius and unit, then click **Generate buffer**. The expanded polygon appears in the map preview and can be downloaded as GeoJSON.",
      "Typical uses: a service radius around a store, a corridor along a road, or a setback zone around a parcel.",
    ],
  },

  "geojson-viewer": {
    faqs: [
      {
        q: "What is GeoJSON?",
        a: "GeoJSON is a JSON-based format for exchanging geospatial data — points, lines, polygons and their attributes. Its structure is simple to read and write and it is supported by virtually every map library and GIS application.",
      },
      {
        q: "Which geometry types are supported?",
        a: "All standard GeoJSON geometry types: Point, MultiPoint, LineString, MultiLineString, Polygon, MultiPolygon and GeometryCollection, all rendered on the map.",
      },
      {
        q: "Is my data uploaded to a server?",
        a: "No. Parsing, visualization and download all happen in your browser; file contents never leave your device.",
      },
      {
        q: "Can I edit the GeoJSON?",
        a: "This tool is focused on viewing and validation. You can edit the text and see the preview update live, and you can format or download the result. For complex editing, use a dedicated GIS application.",
      },
    ],
    guide: [
      "Switch to **Paste text** to type or paste GeoJSON directly, or to **Upload file** to choose a local `.geojson` or `.json` file. In paste mode the content is parsed and validated as you type.",
      "Once parsed, the data is drawn on the map and the tool reports the feature count, the geometry type breakdown and an attribute table with one row per feature. You can pretty-print the JSON and download the GeoJSON.",
    ],
  },

  "shapefile-viewer": {
    faqs: [
      {
        q: "Which files does a Shapefile need?",
        a: "A complete Shapefile needs at least `.shp` (geometry) and `.dbf` (attributes); `.shx` (spatial index) and `.prj` (projection) are strongly recommended. The easiest way is to zip all of them and upload the `.zip` — this tool unpacks and parses it for you.",
      },
      {
        q: "How large can the file be?",
        a: "Everything is parsed in the browser, so keep files under about 50 MB. Larger files may parse or render slowly — clip or simplify the data first.",
      },
      {
        q: "What can I export?",
        a: "The parsed result can be exported as standard GeoJSON (`.geojson`), ready for Mapbox, Leaflet, MapLibre or any GIS application.",
      },
      {
        q: "Is my data uploaded to a server?",
        a: "No. Parsing, visualization and export all happen in your browser.",
      },
    ],
    guide: [
      "Drop a `.shp` file, or a `.zip` containing `shp + dbf + shx`, onto the upload area — or click **Choose file**. The browser parses it with shpjs and shows the geometry on the map together with the attribute table.",
      "When parsing succeeds you can export the result as GeoJSON. Note that a bare `.shp` contains geometry only; attributes live in the `.dbf`, so uploading a zip gives you the complete dataset.",
    ],
  },

  "kml-to-geojson": {
    faqs: [
      {
        q: "What is KML?",
        a: "Keyhole Markup Language is an XML-based format for geographic annotation, originally developed by Keyhole and popularized by Google Earth. It describes points, lines, polygons, image overlays and more, and is an OGC standard.",
      },
      {
        q: "How does KML differ from GeoJSON?",
        a: "KML is XML-based, bulkier and harder to read, but supports styling, network links and ground overlays and is the native format of Google Earth. GeoJSON is JSON-based, compact and easy to parse programmatically, making it the de facto standard for web maps such as Mapbox and Leaflet. This tool converts KML into the more portable GeoJSON.",
      },
      {
        q: "Will anything be lost in conversion?",
        a: "Geometry (Point, LineString, Polygon and so on) and basic properties (name, description) are preserved. KML-specific features such as styles, network links and ground overlays have no direct GeoJSON equivalent and may be kept as properties or dropped.",
      },
      {
        q: "Does it support KMZ?",
        a: "Only uncompressed `.kml` text files are supported. KMZ is a zipped KML — unzip it locally first, then paste or upload the `.kml`.",
      },
    ],
    guide: [
      "Paste KML XML into the **Paste KML** tab, or choose a `.kml` file in the **Upload file** tab, then click **Convert to GeoJSON**. The result can be previewed on the map, inspected as formatted GeoJSON, and copied or downloaded.",
      "Parsing uses `@tmcw/togeojson` entirely in your browser, so KML never leaves your device — safe for sensitive geographic data.",
    ],
  },

  "gpx-to-geojson": {
    faqs: [
      {
        q: "What is GPX?",
        a: "GPS Exchange Format is an open XML standard for exchanging GPS data. Sports watches, bike computers and phone fitness apps use it to store tracks (`trk`), routes (`rte`) and waypoints (`wpt`) in `.gpx` files.",
      },
      {
        q: "What do GPX tracks become?",
        a: "Tracks and routes become GeoJSON LineStrings (MultiLineString when there are several), and waypoints become Points. Each feature keeps its original name, elevation and time properties so it loads directly in Mapbox, Leaflet and similar libraries.",
      },
      {
        q: "Can I convert several files at once?",
        a: "The tool converts one file or one pasted document at a time. For bulk work, convert each file and merge the resulting GeoJSON into a single FeatureCollection with a script.",
      },
      {
        q: "Is my data uploaded?",
        a: "No. All GPX parsing runs locally with `@tmcw/togeojson`; your tracks never leave the device, which makes this safe for personal activity data.",
      },
    ],
    guide: [
      "Paste GPX XML into the **Paste GPX** tab, or choose a `.gpx` file in the **Upload file** tab, then click **Convert to GeoJSON**. The track can be previewed on the map, inspected as formatted GeoJSON, and copied or downloaded.",
      "Parsing uses `@tmcw/togeojson` entirely in your browser, so personal activity data never leaves your device.",
    ],
  },

  "batch-coordinate-converter": {
    faqs: [
      {
        q: "Does it support Excel files?",
        a: "Yes. Upload a `.xlsx` or `.xls` file directly — no need to save as CSV first. The first worksheet is read, with the first row as the header containing longitude and latitude columns (default names `lng` and `lat`, configurable). Results can be downloaded as Excel (.xlsx) or CSV.",
      },
      {
        q: "How many rows can it handle?",
        a: "There is no hard limit — it depends on your machine and browser memory. Tens of thousands of rows typically convert in seconds. The table preview shows the first 100 rows, while **Download CSV** exports everything.",
      },
      {
        q: "How accurate is the conversion?",
        a: "WGS84↔GCJ02 uses the standard encryption formula and GCJ02→WGS84 uses iterative inverse solving, converging to centimeter level; BD09↔GCJ02 uses Baidu's official offset. Batch and single-point conversions use the same math, so results match.",
      },
      {
        q: "Is my data uploaded?",
        a: "No. All CSV parsing and coordinate conversion happen in your browser, so sensitive location data stays local.",
      },
    ],
    guide: [
      "Switch to **Paste CSV** to type or paste data, or to **Upload file** to choose a local `.xlsx`, `.xls`, `.csv` or `.txt`. The first row is the header and must contain the longitude and latitude columns (defaults `lng` and `lat`, configurable); for Excel files the first worksheet is read.",
      "Choose the source and target coordinate systems, then click **Convert**. The result table keeps the original columns and appends the converted longitude and latitude (suffixed with the target system, e.g. `lng_gcj02`, `lat_gcj02`). Failed rows are highlighted with a reason, and the full result can be downloaded.",
    ],
  },

  "wkt-converter": {
    faqs: [
      {
        q: "What is WKT?",
        a: "Well-Known Text is an OGC-defined text notation for vector geometry. It describes geometry types and coordinates in plain text, e.g. `POINT (116.404 39.915)`. It is widely used for data exchange with spatial databases such as PostGIS and MySQL Spatial.",
      },
      {
        q: "Which geometry types are supported?",
        a: "All standard WKT types: Point, MultiPoint, LineString, MultiLineString, Polygon, MultiPolygon and GeometryCollection, including 3D coordinates with a Z value.",
      },
      {
        q: "How does WKT differ from GeoJSON?",
        a: "WKT is a compact plain-text format focused on geometry with no attributes, which makes it ideal for database storage and queries. GeoJSON is JSON-based, can carry geometry and properties together, and is natively handled by web and JavaScript tooling. Geometry converts losslessly between them, but GeoJSON properties are dropped when converting to WKT.",
      },
      {
        q: "Can I convert in bulk?",
        a: "Each conversion handles one WKT string or one GeoJSON FeatureCollection. A FeatureCollection with several features is merged into a GeometryCollection when converted to WKT; the reverse direction wraps a single geometry in a one-feature FeatureCollection. For bulk work, convert in batches or post-process the downloads.",
      },
    ],
    guide: [
      "Use the tabs at the top to pick a direction. For **WKT → GeoJSON**, enter a WKT string such as `POINT (116.404 39.915)` and click **Convert** to get formatted GeoJSON, with map preview and `.geojson` download.",
      "For **GeoJSON → WKT**, enter valid GeoJSON (a FeatureCollection, a Feature or a bare Geometry) and click **Convert** to get a WKT string you can copy, along with a map preview. Multiple features are merged into a GeometryCollection.",
    ],
  },

  "topojson-to-geojson": {
    faqs: [
      {
        q: "What is TopoJSON?",
        a: "TopoJSON is an extension of GeoJSON that stores geometry as shared arcs, so adjacent polygons store their common border only once. That shrinks files dramatically. It was created by Mike Bostock (D3.js) and is widely used for vector data on the web.",
      },
      {
        q: "How does TopoJSON differ from GeoJSON?",
        a: "GeoJSON stores the full coordinate list of every feature — simple and direct, but heavily duplicated where polygons share borders. TopoJSON extracts shared arcs and references them by index, typically producing files around 80% smaller, at the cost of needing a decoder such as topojson-client before a map can draw it. This tool performs that decoding.",
      },
      {
        q: "Is any data lost?",
        a: "No. TopoJSON → GeoJSON is reversible and lossless: coordinates and properties are fully preserved. The only difference is that GeoJSON no longer shares arcs, so the output is usually larger than the original TopoJSON.",
      },
      {
        q: "How large can the file be?",
        a: "Conversion uses topojson-client in the browser, so the limit is available memory. Files up to a few tens of MB usually work. For very large files, use topojson-client in a local Node.js script.",
      },
    ],
    guide: [
      "Paste TopoJSON into the **Paste TopoJSON** tab, or choose a `.topojson` or `.json` file in the **Upload file** tab, then click **Convert to GeoJSON**. The geometry can be previewed on the map, inspected as formatted GeoJSON, and copied or downloaded.",
      "When the TopoJSON contains several objects, the tool converts the first one and shows a selector so you can switch between them. All parsing uses `topojson-client` in your browser, so data never leaves your device.",
    ],
  },

  "csv-to-geojson": {
    faqs: [
      {
        q: "What CSV format is required?",
        a: "The first row must be a header, and the file needs longitude and latitude columns of numeric values. Recognized names include `lng` / `lon` / `longitude` and `lat` / `latitude`, detected automatically. Fields are comma-separated; wrap a field in double quotes if it contains a comma (e.g. \"Beijing, China\").",
      },
      {
        q: "How do I specify the coordinate columns?",
        a: "By default the columns are detected from the header. If detection fails or you want to be explicit, type the header names into the longitude and latitude fields and convert again. Leaving them blank also triggers auto-detection.",
      },
      {
        q: "How many rows can it handle?",
        a: "CSV parsing and GeoJSON generation run in the browser, so the limit is available memory. Tens of thousands of points convert and preview smoothly; for much larger datasets, process them with a local script.",
      },
      {
        q: "Are other columns kept?",
        a: "Yes. Every column, including the coordinate ones, is preserved as a property on each Point feature, so no information is lost and the output is ready for downstream analysis or map rendering.",
      },
    ],
    guide: [
      "Paste CSV into the **Paste CSV** tab, or choose a `.csv` or `.txt` file in the **Upload file** tab. The first row is the header and must contain the coordinate columns. You can name those columns explicitly or leave the fields blank for auto-detection. Click **Convert to GeoJSON** to produce a Point FeatureCollection with map preview, copy and download.",
      "Each row becomes one GeoJSON Point feature, and every non-coordinate column (name, population and so on) is kept as a property. All parsing happens in your browser, so the CSV never leaves your device.",
    ],
  },

  "geojson-export": {
    faqs: [
      {
        q: "How do KML, GPX and CSV differ?",
        a: "KML is Google Earth's markup language, best for visualizing on a map. GPX is the GPS track standard used by navigation devices and activity apps. CSV is a plain table, convenient for Excel and further processing. Each suits a different job.",
      },
      {
        q: "Are properties lost?",
        a: "No. KML keeps them in ExtendedData, GPX keeps the name tag, and CSV writes every property as a column. Polygon ring closure is preserved in KML and GPX as well.",
      },
      {
        q: "Can non-point geometry be exported to CSV?",
        a: "Yes. Point features produce `lng` and `lat` columns; lines and polygons produce `geometry_type` and a WKT geometry column so the shape is preserved in tabular form.",
      },
    ],
    guide: [
      "Paste or upload GeoJSON on the left, pick an output format (KML / GPX / CSV) and the result is generated on the right — click download to save it.",
      "Typical uses: export collected point data as CSV for analysis, polygons as KML for Google Earth, or tracks as GPX for a navigation or fitness app.",
    ],
  },

  "coordinate-picker": {
    faqs: [
      {
        q: "Which coordinate system does the picked coordinate belong to?",
        a: "It depends on the basemap. The default OSM basemap is WGS84 (GPS); the Amap basemap serves GCJ02 tiles, so coordinates picked on it are GCJ02. The tool treats the current basemap system as the source, derives the other two, and labels that column \"basemap system\".",
      },
      {
        q: "What are GCJ02 and BD09 coordinates for?",
        a: "Amap, Tencent Maps and Google Maps in China use GCJ02; Baidu Maps uses BD09. Converting WGS84 into the matching system is what makes a marker land in the right place on those maps instead of being off by tens to hundreds of meters.",
      },
      {
        q: "Does it work on a phone?",
        a: "Yes. The page is responsive, so you can pan and zoom the map and tap to pick coordinates in a mobile browser. Everything is computed on the device and coordinates are never uploaded.",
      },
    ],
    guide: [
      "Click anywhere on the map to pick that point, or type latitude and longitude into the fields. The basemap selector in the top-left corner lets you switch maps — **Amap** tends to load more reliably from mainland China. The current basemap system is treated as the source, and the tool derives WGS84, GCJ02, BD09 and DMS values from it. Click **Copy** to use a value; the column labeled \"basemap system\" holds the coordinate you actually picked.",
      "Typical uses: grab a location's coordinates straight from the map, prepare coordinates in the right system for Baidu or Amap, or check which system someone else's coordinates belong to.",
    ],
  },

  "geojson-formatter": {
    faqs: [
      {
        q: "What does validation check?",
        a: "It checks that the top-level type is valid, that each feature is well formed, that coordinates are finite numbers within sensible ranges (longitude −180 to 180, latitude −90 to 90), and that polygon exterior rings are closed. Every problem is listed so you can locate it.",
      },
      {
        q: "What is the difference between formatting and minifying?",
        a: "Formatting adds indentation and line breaks for readability; minifying strips all whitespace into a single compact line for smaller payloads and API calls. Neither changes the data itself.",
      },
      {
        q: "Should I worry about the unclosed-ring warning?",
        a: "Most GIS software closes a ring automatically, so it is only a warning. If you are importing into a strict application or database, close the first and last coordinate to avoid parse errors.",
      },
    ],
    guide: [
      "Paste or upload GeoJSON, then click **Format** or **Minify**. The tool validates the structure and reports the feature count, geometry type breakdown and bounding box. The result can be copied or downloaded.",
      "Typical uses: debugging GeoJSON returned by an API, health-checking data before handing it to GIS software, or expanding a compact single-line document for review.",
    ],
  },

  "geometry-tools": {
    faqs: [
      {
        q: "How should I choose the simplify tolerance?",
        a: "Tolerance is in degrees and is the maximum allowed deviation between the simplified and original line. Country-scale data at a small scale factor works with 0.01–0.05; city-level data with 0.001–0.005; block-level data around 0.0001. Larger tolerance means fewer vertices and a smaller file, at the cost of shape fidelity.",
      },
      {
        q: "Does union require features to overlap?",
        a: "Yes. Union is only meaningful when features overlap or touch; disjoint features come back unchanged (or as separate geometries). To split a multi-part geometry instead, use **Explode**.",
      },
      {
        q: "Are these operations computed locally?",
        a: "Yes. Everything runs on Turf.js in your browser and no GeoJSON is uploaded, so sensitive data is safe.",
      },
    ],
    guide: [
      "Choose an operation and click **Run**. The result is output as GeoJSON, previewed on the map and available for download. Centroid and bounding box quickly locate a dataset; convex hull gives an outer envelope; simplify reduces data volume; union and explode restructure features.",
      "Typical uses: merge adjacent parcels into one polygon, compress long track point sequences, extract the envelope of a point cloud, or derive a center point for labeling a polygon.",
    ],
  },

  "projection-converter": {
    faqs: [
      {
        q: "How do I choose a Gauss-Krüger zone?",
        a: "For 3° zones the zone number is the central meridian divided by 3 (120°E → zone 40); for 6° zones it is (central meridian + 3) / 6 (120°E → zone 21). China commonly uses 3° zones roughly 25–45. Picking the wrong zone shifts the whole result.",
      },
      {
        q: "How does Web Mercator differ from WGS84?",
        a: "WGS84 is a geographic system in degrees. Web Mercator (EPSG:3857) projects the globe onto a plane in meters, stretching noticeably at high latitudes. Web map tiles such as OSM are served in this projection.",
      },
      {
        q: "Are the seven-parameter presets accurate?",
        a: "The presets (Beijing 1954 → WGS84, Xi'an 1980 → WGS84 and so on) are regional approximations accurate to a few meters, fine for general use. Survey-grade work should use the parameters published by the local mapping authority — every parameter can be edited by hand here.",
      },
    ],
    guide: [
      "Pick a mode and enter latitude/longitude (forward) or projected coordinates (inverse) to get live results. The Gauss-Krüger mode offers 3° and 6° zones with a zone number; the seven-parameter mode includes common datum presets and lets you edit every value.",
      "Typical uses: convert GPS coordinates into the Gauss plane coordinates used in surveying, turn Web map metric coordinates back into latitude/longitude, or approximate a transformation between two geodetic datums.",
    ],
  },

  "geojson-editor": {
    faqs: [
      {
        q: "Where are the features stored?",
        a: "Only in your browser's memory. Nothing is uploaded, and reloading or closing the page clears the data, so remember to **Download .geojson** or copy the text as a backup.",
      },
      {
        q: "Which geometry types are supported?",
        a: "The editor draws Point, LineString and Polygon. Imports also accept the matching Multi types and GeometryCollection, which are split into individual features on load.",
      },
      {
        q: "Are imported properties kept?",
        a: "Yes, in full. Every property of an imported GeoJSON is loaded and can be viewed, edited, added to or deleted in the side panel.",
      },
    ],
    guide: [
      "Choose **Point**, **Line** or **Polygon** and click the map to add features. A point is placed with a single click; for lines and polygons each click adds a vertex and **Finish drawing** ends the feature (polygons close automatically). Switch to **Select** and click a feature to edit its name and custom properties in the side panel.",
      "Typical uses: outline an area on a basemap for annotation, draw a planned route as a line, or hand-fix and create a few vector features before exporting them to QGIS, ArcGIS or an API.",
    ],
  },

  "geojson-to-shp": {
    faqs: [
      {
        q: "What files are inside the zip?",
        a: "Point, line and polygon features are written to separate point / line / polygon layers — a shapefile can hold only one geometry type. Each layer includes `.shp` (geometry), `.shx` (index), `.dbf` (attributes), `.prj` (WGS84 projection) and `.cpg` (UTF-8 encoding declaration). Drag the unzipped files straight into QGIS or ArcGIS.",
      },
      {
        q: "Will non-ASCII attributes turn into mojibake?",
        a: "No. Attributes are written to the `.dbf` as UTF-8 with a `.cpg` declaration, so QGIS 3.x and ArcGIS Pro read Chinese and other non-ASCII text correctly. Note that DBF field names themselves are limited to 10 ASCII characters — non-ASCII property names are rewritten as f0, f1…, so rename them to English first if you need the names preserved.",
      },
      {
        q: "How are Multi geometries handled?",
        a: "MultiPoint is split into individual point records (properties copied); MultiLineString and MultiPolygon are kept as the multi-part structures shapefiles natively support. GeometryCollections are unrolled into their contained points, lines and polygons.",
      },
      {
        q: "Is my data uploaded?",
        a: "No. The `.shp/.shx/.dbf` binaries are generated entirely in your browser — the GeoJSON never leaves your device.",
      },
    ],
    guide: [
      "Paste GeoJSON into the **Paste GeoJSON** tab or upload a `.geojson` / `.json` file, then click **Convert to Shapefile**. The data is previewed on the map and a `shapefile.zip` is generated for one-click download.",
      "The converter writes valid SHP/SHX/DBF binaries in your browser: WGS84 coordinates with a `.prj` file, and UTF-8 attributes with a `.cpg` file so non-ASCII text reads correctly in desktop GIS. Nothing is uploaded to any server.",
    ],
  },

  "map-measure": {
    faqs: [
      {
        q: "How accurate is the measurement?",
        a: "Distances use the Haversine spherical formula segment by segment (about 0.3% error), and areas use the spherical polygon formula. That is fine for parcel estimates and route planning; use professional survey equipment for legal measurement.",
      },
      {
        q: "How do I finish a measurement?",
        a: "Double-click the map or press **Finish** to end the current measurement. Clicking again starts a new segment, and multiple segments are listed and summed. **Undo point** steps back one vertex at a time; **Clear** starts over.",
      },
      {
        q: "How is the area computed?",
        a: "Once at least three vertices are placed, the polygon is closed automatically and the spherical polygon area formula is applied. Results can be shown in m², km², mu, hectares or acres.",
      },
      {
        q: "Can I share a measurement with someone?",
        a: "Yes. Click **Copy share link** — the measurement points are encoded into the URL hash, so anyone opening the link sees the same measurement on the map. The data lives only in the link and never touches a server.",
      },
    ],
    guide: [
      "Pick **Distance** or **Area**, then click on the map to add vertices. Distance mode reports each segment plus the total length; area mode closes the polygon from three vertices and reports perimeter and area. Double-click or press **Finish** to close the current measurement and start another.",
      "Switch the basemap with the control at the top-left of the map. Results convert between km / m / miles and m² / km² / mu / hectares / acres. Use **Copy share link** to send the exact measurement to a colleague — opening the link restores it.",
    ],
  },
  "geocode": {
    faqs: [
      {
        q: "What is geocoding?",
        a: "Geocoding converts addresses or place names into latitude/longitude coordinates. Typical uses: turning a customer address list into map markers, converting a directory of schools or hospitals into spatial data, or adding coordinate columns to a spreadsheet. The reverse operation (coordinates to address) is reverse geocoding.",
      },
      {
        q: "Are batch queries limited?",
        a: "This tool uses the OpenStreetMap Nominatim public API, limited to about one request per second, so batch lookups run line by line with live progress and can be stopped anytime. A few dozen rows work fine; for hundreds or thousands of addresses in production, use a commercial provider such as Mapbox, Google or Amap.",
      },
      {
        q: "How well are Chinese addresses recognized?",
        a: "City, district and town-level names resolve well. House-number precision depends on OpenStreetMap community coverage in that area — first- and second-tier cities usually resolve to street or neighbourhood level. Each result shows the matched type and full standardized address so you can judge match quality.",
      },
      {
        q: "Which coordinate system is returned?",
        a: "The API returns WGS84 longitude/latitude. The CSV download includes extra columns converted to GCJ02 and BD09 for use with Chinese maps; the GeoJSON download is standard WGS84.",
      },
    ],
    guide: [
      "Enter one address per line (Chinese, English or mixed) and press **Look up**. The results table shows each address with its coordinates and matched standardized address; the first hit is marked on the map.",
      "**Download CSV** includes WGS84, GCJ02 and BD09 coordinate columns; **Download GeoJSON** is ready for map development. Requests go straight from your browser to OpenStreetMap — addresses never pass through this site.",
    ],
  },
  "heatmap-generator": {
    faqs: [
      {
        q: "What data formats are supported?",
        a: "Two: a CSV whose header row includes longitude/latitude columns (auto-detected names such as `lng`, `lon`, `longitude`, `lat`, `latitude`) plus an optional `weight`/`count`/`value` column — or GeoJSON point features (a `weight` property is used when present). Paste text or upload a file.",
      },
      {
        q: "How is the heatmap computed?",
        a: "MapLibre GL's heatmap layer renders a kernel density estimation on the GPU in real time: each point spreads influence around itself proportional to its weight, and denser areas shift color from blue through green and yellow to red. Radius controls the spread, intensity scales the overall weight, and edits re-render instantly.",
      },
      {
        q: "Can I export an image?",
        a: "Yes — **Export PNG** saves the current map view. Export requires CORS-enabled basemap tiles: OSM / CARTO works, while AMap tiles may block the export. Switch basemaps and retry if it fails.",
      },
      {
        q: "How much data can it handle?",
        a: "GPU rendering in the browser handles tens of thousands to hundreds of thousands of points smoothly. Everything is computed locally — data never leaves your device.",
      },
    ],
    guide: [
      "Paste CSV data (header row with lng/lat columns, optional weight column) or upload a file on the left; the map renders the heatmap live. Tune radius, intensity and opacity with the sliders, and switch between OSM and AMap basemaps.",
      "**Export PNG** saves the current view as an image and **Download GeoJSON** exports the normalized points for further development. All rendering happens in your browser's GPU — nothing is uploaded.",
    ],
  },
  "reverse-geocode": {
    faqs: [
      {
        q: "What is reverse geocoding?",
        a: "Reverse geocoding turns latitude/longitude coordinates into a human-readable address — the opposite of geocoding (address to coordinates). Typical uses: resolving GPS track points to place names, reading photo geotags, confirming user-reported locations.",
      },
      {
        q: "What data source is used, and how precise is it?",
        a: "The OpenStreetMap Nominatim public API. Coverage is good worldwide; house-number precision varies by region. In the US and Europe addresses often resolve down to the house number; elsewhere results typically reach the road or neighbourhood level.",
      },
      {
        q: "Which coordinate system should I use?",
        a: "Queries use WGS84 longitude/latitude. Coordinates picked on the map are converted to WGS84 automatically. If your input is in GCJ02 or BD09, convert it with the Coordinate System Converter first.",
      },
      {
        q: "Are there usage limits?",
        a: "The public Nominatim API is limited to roughly one request per second, which suits single lookups. Requests go straight from your browser to OpenStreetMap — coordinates never pass through this site. For bulk reverse geocoding, use a commercial API or a self-hosted Nominatim instance.",
      },
    ],
    guide: [
      "Click anywhere on the map to fill in the coordinates (or type them manually), then press **Look up address**. The result shows the full formatted address plus its parts — country, state, city, district, road, house number — with one-click copy.",
      "The API is OpenStreetMap's public Nominatim service, called directly from your browser. Address granularity depends on local OSM community coverage.",
    ],
  },
};
