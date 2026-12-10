"use client";

// OpenStreetMap 分类数据下载器：
// 选行政区划（级联）→ 选数据类别 → 浏览器直连 Overpass API 查询 →
// osmtogeojson 转 GeoJSON → 地图预览 + GeoJSON / Shapefile / KML / CSV 下载。
//
// 关键设计：
// - 查询范围用既有行政区划边界（public/boundaries/{adcode}.json，GCJ02），
//   抽稀转 WGS84 后作为 Overpass poly 过滤多边形；
// - 按类别做面积护栏，超范围直接禁止查询并引导换小区域，
//   避免公共 Overpass 服务超时（国内网络下几乎必败）；
// - OSM 数据为原生 WGS84：配 OSM/CARTO 底图零偏移，
//   切高德底图时浏览器端转 GCJ02 对齐。
import { useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import type { Feature, FeatureCollection } from "geojson";
import type { GeoJSONSource } from "maplibre-gl";
import { basemapStyleFor, swapBasemap, type BasemapId } from "@/lib/basemap";
import { gcj02ToWgs84, wgs84ToGcj02 } from "@/lib/coord/transform";
import { BasemapSwitcher } from "@/components/BasemapSwitcher";
import { geojsonToShpZip, downloadBlob } from "@/lib/geo/shp-writer";
import { geojsonToKml, geojsonToCsv } from "@/lib/geo/format-export";
import { useLang, useT } from "@/components/LangProvider";
import { loadMaplibre } from "@/lib/maplibre";
import { boundaryNodes, childNodes, getBoundaryNode } from "@/lib/boundaries-data";
import {
  OVERPASS_ENDPOINTS,
  getOsmCategory,
  osmCategories,
  boundaryToPolyString,
  estimateAreaKm2,
  buildOverpassQuery,
  queryOverpass,
  osmJsonToGeojson,
  countByKind,
  osmLandingAdcodes,
  type OsmCategorySlug,
} from "@/lib/osm-data";

const copy = {
  zh: {
    regionLabel: "查询区域",
    provincePlaceholder: "选择省份 / 直辖市",
    childPlaceholder: "选择地市 / 区县（可选）",
    wholeRegion: (n: string) => `整个${n}`,
    categoryLabel: "数据类别",
    queryBtn: "开始查询",
    querying: "查询中…",
    queryHint: "查询直连 Overpass 公共 API，视数据量约需 10-90 秒，请耐心等待。",
    tryingEndpoint: (ep: string, n: number, total: number) =>
      `正在请求镜像 ${n}/${total}：${new URL(ep).host}`,
    loadingBoundary: "正在加载区域边界…",
    areaTooLarge: (area: number, max: number) =>
      `该区域面积约 ${area.toLocaleString(undefined, { maximumFractionDigits: 0 })} km²，超过此类别 ${max.toLocaleString()} km² 的查询上限。`,
    areaTooLargeHint: "请选择更小的地市或区县，或换用更轻量的数据类别。大范围数据建议从下方 Geofabrik 打包下载。",
    noData: "查询成功，但此范围内没有该类别的 OSM 数据（该区域覆盖度可能较低）。",
    queryFailed: "查询失败：所有 Overpass 公共镜像均未响应。",
    queryFailedHint:
      "公共服务繁忙、网络不通，或你的出口 IP 被该公益服务限流。可稍后重试、缩小查询范围（区县级成功率最高），或改用下方 Geofabrik 打包下载。",
    resultStats: (n: number, ms: number) =>
      `共 ${n.toLocaleString()} 个要素 · 查询耗时 ${(ms / 1000).toFixed(1)} 秒`,
    kindPoint: (n: number) => `点 ${n.toLocaleString()}`,
    kindLine: (n: number) => `线 ${n.toLocaleString()}`,
    kindPolygon: (n: number) => `面 ${n.toLocaleString()}`,
    displayCap: (n: number) => `（地图仅渲染前 ${n.toLocaleString()} 个要素，下载包含全部）`,
    downloadTitle: "下载数据",
    dlGeojson: "GeoJSON（WGS84）",
    dlGeojsonGcj: "GeoJSON（GCJ02 火星坐标）",
    dlShp: "Shapefile (.zip)",
    dlKml: "KML",
    dlCsv: "CSV（表格）",
    converting: "生成中…",
    attribution: "数据 © OpenStreetMap 贡献者（ODbL 协议）",
    noteTitle: "数据与使用说明",
    noteBody:
      "数据来自 OpenStreetMap（OSM）众包项目，采用 ODbL 协议：使用需署名「© OpenStreetMap 贡献者」，基于此数据生产的衍生数据库需以相同协议共享。OSM 为开放众包数据，覆盖度与准确性因地区而异，不代表本站立场；涉及国界、行政区划等正式用途请以官方标准地图为准。查询服务由 Overpass API 公共镜像提供，大范围查询可能超时，请优先选择区县范围。",
    otherRegions: "其他地区",
    bulkTitle: "需要全省 / 全国批量数据？",
    bulkBody:
      "Overpass 适合区县级即时查询。省级以上批量数据建议直接下载打包好的提取文件：Geofabrik 提供中国区划的每日更新 PBF / Shapefile 提取。",
    bulkLink: "前往 Geofabrik 中国数据页 ↗",
    selectRegionFirst: "请先选择查询区域",
  },
  en: {
    regionLabel: "Region",
    provincePlaceholder: "Select a province / municipality",
    childPlaceholder: "Select a city / district (optional)",
    wholeRegion: (n: string) => `All of ${n}`,
    categoryLabel: "Data category",
    queryBtn: "Run query",
    querying: "Querying…",
    queryHint: "Queries go directly to the public Overpass API and typically take 10-90 seconds depending on data volume.",
    tryingEndpoint: (ep: string, n: number, total: number) =>
      `Trying mirror ${n}/${total}: ${new URL(ep).host}`,
    loadingBoundary: "Loading region boundary…",
    areaTooLarge: (area: number, max: number) =>
      `This region covers roughly ${area.toLocaleString(undefined, { maximumFractionDigits: 0 })} km², above the ${max.toLocaleString()} km² limit for this category.`,
    areaTooLargeHint:
      "Pick a smaller city or district, or choose a lighter category. For large areas use the Geofabrik bulk extracts below.",
    noData: "The query succeeded, but there is no OSM data of this category in this area (coverage may be low here).",
    queryFailed: "Query failed: none of the public Overpass mirrors responded.",
    queryFailedHint:
      "The volunteer-run service is busy, unreachable, or rate-limiting your exit IP. Try again later, use a smaller (county-level) area — those succeed most often — or use the Geofabrik bulk extracts below.",
    resultStats: (n: number, ms: number) =>
      `${n.toLocaleString()} features · query took ${(ms / 1000).toFixed(1)}s`,
    kindPoint: (n: number) => `${n.toLocaleString()} points`,
    kindLine: (n: number) => `${n.toLocaleString()} lines`,
    kindPolygon: (n: number) => `${n.toLocaleString()} polygons`,
    displayCap: (n: number) => `(map renders the first ${n.toLocaleString()} features only; downloads include everything)`,
    downloadTitle: "Download data",
    dlGeojson: "GeoJSON (WGS84)",
    dlGeojsonGcj: "GeoJSON (GCJ02)",
    dlShp: "Shapefile (.zip)",
    dlKml: "KML",
    dlCsv: "CSV (spreadsheet)",
    converting: "Generating…",
    attribution: "Data © OpenStreetMap contributors (ODbL)",
    noteTitle: "About the data",
    noteBody:
      "Data comes from OpenStreetMap (OSM), a crowdsourced project licensed under ODbL: you must credit “© OpenStreetMap contributors” and share derived databases alike. Coverage and accuracy vary by region. Queries are served by public Overpass API mirrors; large areas may time out, so prefer county-level regions.",
    otherRegions: "Other regions",
    bulkTitle: "Need province-wide or national bulk data?",
    bulkBody:
      "Overpass is best for county-sized live queries. For larger extracts download the pre-built files: Geofabrik publishes daily updated PBF / Shapefile extracts for China.",
    bulkLink: "Open Geofabrik China extracts ↗",
    selectRegionFirst: "Please select a region first",
  },
};

/** 坐标转换遍历 */
function transformGeom(geom: Feature["geometry"], fn: (lng: number, lat: number) => { lng: number; lat: number }): Feature["geometry"] {
  if (!geom) return geom;
  const walk = (coords: unknown): unknown => {
    if (typeof (coords as number[])[0] === "number") {
      const [lng, lat] = coords as number[];
      const r = fn(lng, lat);
      return [r.lng, r.lat];
    }
    return (coords as unknown[]).map(walk);
  };
  if (geom.type === "GeometryCollection") {
    return { ...geom, geometries: geom.geometries.map((g) => transformGeom(g, fn)!) };
  }
  return { ...geom, coordinates: walk((geom as { coordinates: unknown }).coordinates) as never };
}

function transformFc(fc: FeatureCollection, fn: (lng: number, lat: number) => { lng: number; lat: number }): FeatureCollection {
  return {
    type: "FeatureCollection",
    features: fc.features.map((f) => ({ ...f, geometry: transformGeom(f.geometry, fn) })),
  };
}

/** 地图渲染上限：超出部分仍包含在下载中 */
const RENDER_CAP = 20000;

const level1Nodes = boundaryNodes.filter((n) => n.l === "province").sort((a, b) => a.a - b.a);

export function OsmDownloader({
  initialAdcode,
  fixedCategory,
}: {
  initialAdcode?: number;
  fixedCategory?: OsmCategorySlug;
}) {
  const lang = useLang();
  const t = useT(copy);
  const homePrefix = lang === "en" ? "/en" : "";

  // ── 区域选择状态 ──
  const initNode = initialAdcode ? getBoundaryNode(initialAdcode) : undefined;
  const initL1 = initNode
    ? initNode.l === "province"
      ? initNode.a
      : (initNode.r ?? []).find((a) => getBoundaryNode(a)?.l === "province") ?? null
    : null;
  const [level1, setLevel1] = useState<number | "">(initL1 ?? "");
  const [adcode, setAdcode] = useState<number | "">(initialAdcode ?? "");
  const [catSlug, setCatSlug] = useState<OsmCategorySlug>(fixedCategory ?? "poi");

  const level2Nodes = useMemo(
    () => (level1 ? childNodes(Number(level1)).sort((a, b) => a.a - b.a) : []),
    [level1]
  );
  // 第二级当前应显示的节点：adcode 是第二级成员（如直辖市的区）时就是它本身；
  // adcode 是第三级区县时，取其所属地市（面包屑 r 的最后一项）——
  // 否则下拉会错误回退成「整个省」且第三级消失。
  const level2Selected = useMemo(() => {
    if (!adcode) return undefined;
    const node = getBoundaryNode(Number(adcode));
    if (!node) return undefined;
    const direct = level2Nodes.find((n) => n.a === node.a);
    if (direct) return direct;
    if (node.l === "district") {
      const r = node.r ?? [];
      const parent = r[r.length - 1];
      return level2Nodes.find((n) => n.a === parent);
    }
    return undefined;
  }, [level2Nodes, adcode]);
  // 只有清单内的 adcode 才有落地页；选中区县时回退到其所属地市/省份的落地页，
  // 都没有则回退到类别首页，避免链到未生成的 /osm-data/{cat}/{adcode}/ 造成 404。
  const landingAdcodes = useMemo(() => new Set(osmLandingAdcodes()), []);
  const landingTarget = useMemo(() => {
    if (adcode && landingAdcodes.has(Number(adcode))) return Number(adcode);
    if (level2Selected && landingAdcodes.has(level2Selected.a)) return level2Selected.a;
    if (level1 && landingAdcodes.has(Number(level1))) return Number(level1);
    return null;
  }, [adcode, level1, level2Selected, landingAdcodes]);
  const level3Nodes = useMemo(
    () => (level2Selected ? childNodes(level2Selected.a).sort((a, b) => a.a - b.a) : []),
    [level2Selected]
  );

  // ── 查询状态 ──
  type Phase =
    | { kind: "idle" }
    | { kind: "running"; message: string }
    | { kind: "done"; fc: FeatureCollection; elapsedMs: number }
    | { kind: "error"; message: string; hint?: string };
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [areaError, setAreaError] = useState<{ area: number; max: number } | null>(null);
  const [busy, setBusy] = useState<string>("");

  // ── 地图 ──
  const [baseMap, setBaseMap] = useState<BasemapId>("osm"); // OSM 数据为 WGS84，配全球底图零偏移
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const baseMapRef = useRef(baseMap);
  baseMapRef.current = baseMap;
  const loadedBasemapRef = useRef<BasemapId | null>(null);

  // 边界（GCJ02 原样）必须为 state：加载完成后需要触发重渲染以解锁查询按钮。
  // 查询结果走 ref 即可，因为结果到达时必然伴随 phase 状态更新。
  const [boundary, setBoundary] = useState<Feature | null>(null);
  const resultFcRef = useRef<FeatureCollection | null>(null);

  // 初始化地图
  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;
    (async () => {
      const maplibregl = await loadMaplibre();
      if (cancelled || !containerRef.current) return;
      const map = new maplibregl.Map({
        container: containerRef.current,
        style: basemapStyleFor(baseMapRef.current),
        center: [105, 35],
        zoom: 3,
      });
      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl(), "top-right");
      const ensureLayers = () => {
        if (cancelled) return false;
        try {
          if (!map.getSource("osm-data")) {
            map.addSource("osm-data", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          }
          if (!map.getSource("region")) {
            map.addSource("region", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          }
          const layers: import("maplibre-gl").LayerSpecification[] = [
            {
              id: "region-line",
              type: "line",
              source: "region",
              paint: { "line-color": "#0e7490", "line-width": 2.5, "line-dasharray": [2, 1.5] },
            },
            {
              id: "osm-polygon",
              type: "fill",
              source: "osm-data",
              filter: ["==", ["geometry-type"], "Polygon"],
              paint: { "fill-color": "#0891b2", "fill-opacity": 0.35 },
            },
            {
              id: "osm-polygon-line",
              type: "line",
              source: "osm-data",
              filter: ["==", ["geometry-type"], "Polygon"],
              paint: { "line-color": "#0891b2", "line-width": 0.8, "line-opacity": 0.8 },
            },
            {
              id: "osm-line",
              type: "line",
              source: "osm-data",
              filter: ["==", ["geometry-type"], "LineString"],
              paint: { "line-color": "#0891b2", "line-width": 1.5 },
            },
            {
              id: "osm-point",
              type: "circle",
              source: "osm-data",
              filter: ["==", ["geometry-type"], "Point"],
              paint: { "circle-color": "#0891b2", "circle-radius": 3.5, "circle-stroke-color": "#ffffff", "circle-stroke-width": 1 },
            },
          ];
          for (const l of layers) {
            if (!map.getLayer(l.id)) map.addLayer(l);
          }
          return true;
        } catch {
          return false;
        }
      };
      let retryTimer: ReturnType<typeof setTimeout> | null = null;
      const ensureWithRetry = (attempts: number) => {
        if (cancelled) return;
        if (ensureLayers()) {
          loadedBasemapRef.current = baseMapRef.current;
          setMapReady(true);
          syncRef.current();
          return;
        }
        if (attempts > 0) retryTimer = setTimeout(() => ensureWithRetry(attempts - 1), 300);
      };
      map.on("styledata", () => ensureWithRetry(0));
      ensureWithRetry(20);
    })();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 底图切换
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (loadedBasemapRef.current === baseMap) return;
    loadedBasemapRef.current = baseMap;
    swapBasemap(map, baseMap);
    syncRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseMap, mapReady]);

  // 数据写入地图：内部一律存 WGS84，amap 底图时转 GCJ02
  const sync = () => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const toGcj = baseMap === "amap";
    const convert = (fc: FeatureCollection) =>
      toGcj ? transformFc(fc, wgs84ToGcj02) : fc;

    const regionSrc = map.getSource("region") as GeoJSONSource | undefined;
    if (regionSrc) {
      if (boundary) {
        // 边界文件本身是 GCJ02：先归一到 WGS84 再按底图转换
        const wgs = transformGeom(boundary.geometry, gcj02ToWgs84);
        const display = toGcj ? boundary.geometry : wgs;
        regionSrc.setData({ type: "FeatureCollection", features: [{ ...boundary, geometry: display }] });
      } else {
        regionSrc.setData({ type: "FeatureCollection", features: [] });
      }
    }

    const dataSrc = map.getSource("osm-data") as GeoJSONSource | undefined;
    const fc = resultFcRef.current;
    if (dataSrc) {
      if (fc) {
        const capped = fc.features.length > RENDER_CAP ? { ...fc, features: fc.features.slice(0, RENDER_CAP) } : fc;
        dataSrc.setData(convert(capped));
      } else {
        dataSrc.setData({ type: "FeatureCollection", features: [] });
      }
    }

    // 图层配色跟随类别
    try {
      const color = getOsmCategory(catSlug)?.color ?? "#0891b2";
      for (const id of ["osm-polygon", "osm-polygon-line", "osm-line"]) {
        if (map.getLayer(id)) map.setPaintProperty(id, id === "osm-polygon" ? "fill-color" : "line-color", color);
      }
      if (map.getLayer("osm-point")) map.setPaintProperty("osm-point", "circle-color", color);
    } catch {
      /* style not ready */
    }
  };
  const syncRef = useRef(sync);
  syncRef.current = sync;

  // 类别或底图变化时重刷配色
  useEffect(() => {
    sync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catSlug, baseMap, mapReady]);

  const fitToFeature = (feature: Feature) => {
    const map = mapRef.current;
    if (!map) return;
    let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
    const walk = (coords: unknown): void => {
      if (!Array.isArray(coords)) return;
      if (typeof coords[0] === "number") {
        const [lng, lat] = coords as number[];
        minLng = Math.min(minLng, lng);
        maxLng = Math.max(maxLng, lng);
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
        return;
      }
      (coords as unknown[]).forEach(walk);
    };
    const geom = feature.geometry;
    if (geom && geom.type !== "GeometryCollection") walk((geom as { coordinates: unknown }).coordinates);
    if (Number.isFinite(minLng)) {
      try {
        map.fitBounds([minLng, minLat, maxLng, maxLat], { padding: 40, maxZoom: 12 });
      } catch {
        /* ignore */
      }
    }
  };

  // 加载区域边界文件（GCJ02）
  const loadBoundary = async (code: number): Promise<Feature | null> => {
    const res = await fetch(`/boundaries/${code}.json`);
    if (!res.ok) return null;
    return (await res.json()) as Feature;
  };

  // 区域变化：清结果、加载边界
  useEffect(() => {
    setPhase({ kind: "idle" });
    setAreaError(null);
    resultFcRef.current = null;
    setBoundary(null);
    if (!adcode) {
      syncRef.current();
      return;
    }
    let cancelled = false;
    const code = Number(adcode);
    loadBoundary(code).then((feature) => {
      if (cancelled) return;
      setBoundary(feature);
      if (feature) {
        // 地图 fitBounds 永远使用 WGS84 坐标（底图自己的瓦片偏移由瓦片源处理），
        // 因此先转 WGS84 再缩放，避免 GCJ02 边界在全国/全球底图上偏出视野
        fitToFeature({ ...feature, geometry: transformGeom(feature.geometry, gcj02ToWgs84) });
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adcode]);

  // 面积护栏：边界或类别任一变化时重新校验（state 驱动，保证按钮实时解锁/禁用）
  useEffect(() => {
    setAreaError(null);
    if (!boundary) return;
    const area = estimateAreaKm2(boundary);
    const c = getOsmCategory(catSlug)!;
    if (area > c.maxAreaKm2) setAreaError({ area, max: c.maxAreaKm2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boundary, catSlug]);

  // 边界加载完成后刷新地图叠加层
  useEffect(() => {
    syncRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boundary]);

  // ── 查询 ──
  const runQuery = async () => {
    const feature = boundary;
    const node = adcode ? getBoundaryNode(Number(adcode)) : undefined;
    if (!feature || !node || phase.kind === "running") return;
    const c = getOsmCategory(catSlug)!;

    const area = estimateAreaKm2(feature);
    if (area > c.maxAreaKm2) {
      setAreaError({ area, max: c.maxAreaKm2 });
      return;
    }

    const polyStr = boundaryToPolyString(feature);
    if (!polyStr) {
      setPhase({ kind: "error", message: t.queryFailed, hint: "boundary polygon unavailable" });
      return;
    }

    const query = buildOverpassQuery(c, polyStr);
    setPhase({ kind: "running", message: t.tryingEndpoint(OVERPASS_ENDPOINTS[0], 1, OVERPASS_ENDPOINTS.length) });
    const startedAt = Date.now();
    try {
      const result = await queryOverpass(query, (ep, n, total) => {
        setPhase({ kind: "running", message: t.tryingEndpoint(ep, n, total) });
      });
      const fc = await osmJsonToGeojson(result.json);
      // 剔除无坐标几何
      fc.features = fc.features.filter((f) => f.geometry);
      if (!fc.features.length) {
        setPhase({ kind: "error", message: t.noData });
        resultFcRef.current = null;
      } else {
        resultFcRef.current = fc;
        setPhase({ kind: "done", fc, elapsedMs: Date.now() - startedAt });
      }
      syncRef.current();
    } catch {
      resultFcRef.current = null;
      setPhase({ kind: "error", message: t.queryFailed, hint: t.queryFailedHint });
      syncRef.current();
    }
  };

  // ── 下载 ──
  const filenameBase = () => {
    const node = adcode ? getBoundaryNode(Number(adcode)) : undefined;
    return `osm-${catSlug}-${node?.a ?? "region"}`;
  };

  const downloadText = (content: string, filename: string, mime: string) => {
    downloadBlob(new Blob([content], { type: mime }), filename);
  };

  /** 下载前给每个要素补充元信息，满足 ODbL 署名要求 */
  const withMeta = (fc: FeatureCollection): FeatureCollection => ({
    ...fc,
    features: fc.features.map((f) => ({
      ...f,
      properties: {
        ...(f.properties ?? {}),
        source: "OpenStreetMap",
        license: "ODbL - www.openstreetmap.org/copyright",
      },
    })),
  });

  const dlGeojson = (toGcj: boolean) => {
    const fc = resultFcRef.current;
    if (!fc) return;
    const out = withMeta(toGcj ? transformFc(fc, wgs84ToGcj02) : fc);
    downloadText(JSON.stringify(out), `${filenameBase()}-${toGcj ? "gcj02" : "wgs84"}.geojson`, "application/geo+json");
  };

  const dlShp = async () => {
    const fc = resultFcRef.current;
    if (!fc || busy) return;
    setBusy("shp");
    try {
      const result = await geojsonToShpZip(withMeta(fc), filenameBase());
      downloadBlob(result.blob, `${filenameBase()}-wgs84-shapefile.zip`);
    } finally {
      setBusy("");
    }
  };

  const dlKml = () => {
    const fc = resultFcRef.current;
    if (!fc) return;
    downloadText(geojsonToKml(withMeta(fc)), `${filenameBase()}-wgs84.kml`, "application/vnd.google-earth.kml+xml");
  };

  const dlCsv = () => {
    const fc = resultFcRef.current;
    if (!fc) return;
    downloadText("﻿" + geojsonToCsv(withMeta(fc)), `${filenameBase()}-wgs84.csv`, "text/csv;charset=utf-8");
  };

  const running = phase.kind === "running";
  const node = adcode ? getBoundaryNode(Number(adcode)) : undefined;

  return (
    <div className="space-y-5">
      {/* 选择区 */}
      <div className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">{t.regionLabel}</p>
          <div className="flex flex-col gap-2">
            <select
              value={level1}
              onChange={(e) => {
                const v = e.target.value ? Number(e.target.value) : "";
                setLevel1(v);
                setAdcode(v);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
            >
              <option value="">{t.provincePlaceholder}</option>
              {level1Nodes.map((n) => (
                <option key={n.a} value={n.a}>
                  {n.n}
                </option>
              ))}
            </select>
            {level2Nodes.length > 0 && (
              <select
                value={level2Selected ? level2Selected.a : ""}
                onChange={(e) => {
                  const v = e.target.value ? Number(e.target.value) : Number(level1);
                  setAdcode(v);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
              >
                <option value="">{level1 ? t.wholeRegion(getBoundaryNode(Number(level1))?.n ?? "") : t.childPlaceholder}</option>
                {level2Nodes.map((n) => (
                  <option key={n.a} value={n.a}>
                    {n.n}
                  </option>
                ))}
              </select>
            )}
            {level3Nodes.length > 0 && level2Selected && (
              <select
                value={level3Nodes.some((n) => n.a === adcode) ? adcode : ""}
                onChange={(e) => {
                  const v = e.target.value ? Number(e.target.value) : level2Selected.a;
                  setAdcode(v);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
              >
                <option value="">{t.wholeRegion(level2Selected.n)}</option>
                {level3Nodes.map((n) => (
                  <option key={n.a} value={n.a}>
                    {n.n}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">{t.categoryLabel}</p>
          {fixedCategory ? (
            <div className="flex flex-wrap gap-1.5">
              {osmCategories.map((c) => (
                <Link
                  key={c.slug}
                  href={
                    landingTarget
                      ? `${homePrefix}/osm-data/${c.slug}/${landingTarget}/`
                      : `${homePrefix}/osm-data/${c.slug}/`
                  }
                  className={
                    "rounded-lg border px-3 py-1.5 text-sm transition " +
                    (c.slug === catSlug
                      ? "border-brand-500 bg-brand-50 font-medium text-brand-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-brand-300")
                  }
                >
                  {lang === "en" ? c.en : c.zh}
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {osmCategories.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCatSlug(c.slug)}
                  className={
                    "rounded-lg border px-3 py-1.5 text-sm transition " +
                    (c.slug === catSlug
                      ? "border-brand-500 bg-brand-50 font-medium text-brand-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-brand-300")
                  }
                >
                  {lang === "en" ? c.en : c.zh}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 面积护栏提示 */}
      {areaError && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium text-amber-800">{t.areaTooLarge(areaError.area, areaError.max)}</p>
          <p className="mt-1 text-xs leading-relaxed text-amber-700">{t.areaTooLargeHint}</p>
        </div>
      )}

      {/* 查询按钮 */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={runQuery}
          disabled={!adcode || !boundary || !!areaError || running}
          className="btn-primary disabled:opacity-40"
        >
          {running ? t.querying : t.queryBtn}
        </button>
        {!adcode && <span className="text-xs text-slate-400">{t.selectRegionFirst}</span>}
        {running && <span className="text-xs text-slate-500">{phase.message}</span>}
        {!running && adcode && <span className="text-xs text-slate-400">{t.queryHint}</span>}
      </div>

      {/* 错误 */}
      {phase.kind === "error" && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{phase.message}</p>
          {phase.hint && <p className="mt-1 text-xs leading-relaxed text-red-600">{phase.hint}</p>}
        </div>
      )}

      {/* 地图 */}
      <div className="relative h-[26rem] w-full overflow-hidden rounded-lg border border-slate-200">
        <div ref={containerRef} className="h-full w-full" />
        <BasemapSwitcher value={baseMap} onChange={setBaseMap} />
      </div>

      {/* 结果统计 + 下载 */}
      {phase.kind === "done" && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
              {t.resultStats(phase.fc.features.length, phase.elapsedMs)}
            </span>
            {(() => {
              const k = countByKind(phase.fc);
              return (
                <>
                  {k.point > 0 && <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{t.kindPoint(k.point)}</span>}
                  {k.line > 0 && <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{t.kindLine(k.line)}</span>}
                  {k.polygon > 0 && <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{t.kindPolygon(k.polygon)}</span>}
                </>
              );
            })()}
            {phase.fc.features.length > RENDER_CAP && (
              <span className="text-xs text-slate-400">{t.displayCap(RENDER_CAP)}</span>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-700">
                {t.downloadTitle}
                {node ? ` · ${node.n}` : ""}
              </p>
              <p className="text-xs text-slate-400">{t.attribution}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => dlGeojson(false)} className="btn-primary">
                {t.dlGeojson}
              </button>
              <button type="button" onClick={() => dlGeojson(true)} className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                {t.dlGeojsonGcj}
              </button>
              <button type="button" onClick={dlShp} disabled={busy === "shp"} className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40">
                {busy === "shp" ? t.converting : t.dlShp}
              </button>
              <button type="button" onClick={dlKml} className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                {t.dlKml}
              </button>
              <button type="button" onClick={dlCsv} className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                {t.dlCsv}
              </button>
            </div>
          </div>
        </>
      )}

      {/* 说明 */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-700">{t.noteTitle}</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">{t.noteBody}</p>
      </div>

      {/* Geofabrik 批量下载 */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <p className="text-sm font-medium text-slate-700">{t.bulkTitle}</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">{t.bulkBody}</p>
        <a
          href="https://download.geofabrik.de/asia/china.html"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm font-medium text-brand-600 transition hover:text-brand-700"
        >
          {t.bulkLink}
        </a>
      </div>
    </div>
  );
}
