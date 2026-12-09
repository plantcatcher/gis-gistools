"use client";

// 行政区划边界查看与下载：加载 /boundaries/{adcode}.json（GCJ02，已简化），
// 地图预览（默认高德底图，坐标系一致无偏移），面积/周长计算，
// 下载 GeoJSON（GCJ02 / WGS84）、Shapefile zip、KML。
import { useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Feature, FeatureCollection, Position } from "geojson";
import type { GeoJSONSource } from "maplibre-gl";
import { basemapStyleFor, type BasemapId } from "@/lib/basemap";
import { gcj02ToWgs84, wgs84ToGcj02 } from "@/lib/coord/transform";
import { sphericalArea, haversine } from "@/lib/geo";
import { BasemapSwitcher } from "@/components/BasemapSwitcher";
import { geojsonToShpZip, downloadBlob } from "@/lib/geo/shp-writer";
import { useT } from "@/components/LangProvider";
import { loadMaplibre } from "@/lib/maplibre";

const copy = {
  zh: {
    loading: "正在加载边界数据…",
    loadError: "边界数据加载失败，请刷新重试",
    childrenLabel: (n: number) => `下辖 ${n} 个下级区划`,
    areaLabel: "面积约",
    perimeterLabel: "周长约",
    centerLabel: "中心点",
    adcodeLabel: "区划代码",
    downloadTitle: "下载边界数据",
    dlGeojsonGcj: "GeoJSON（GCJ02 火星坐标）",
    dlGeojsonWgs: "GeoJSON（WGS84）",
    dlShp: "Shapefile (.zip)",
    dlKml: "KML",
    converting: "生成中…",
    noteTitle: "数据说明",
    noteBody:
      "边界数据来源于高德地图行政区划（GCJ02 火星坐标系），经抽稀简化以减小体积，适用于可视化、区域筛选、Web 开发等场景，精度不满足测绘级要求。需要精确坐标系时请选择 WGS84 版本下载。Shapefile 按 WGS84 写入 .prj，属性 UTF-8 编码中文不乱码。",
  },
  en: {
    loading: "Loading boundary data…",
    loadError: "Failed to load boundary data. Please refresh.",
    childrenLabel: (n: number) => `${n} subdivisions`,
    areaLabel: "Area ≈",
    perimeterLabel: "Perimeter ≈",
    centerLabel: "Center",
    adcodeLabel: "Adcode",
    downloadTitle: "Download boundary data",
    dlGeojsonGcj: "GeoJSON (GCJ02)",
    dlGeojsonWgs: "GeoJSON (WGS84)",
    dlShp: "Shapefile (.zip)",
    dlKml: "KML",
    converting: "Generating…",
    noteTitle: "About the data",
    noteBody:
      "Boundary data comes from Amap administrative divisions in GCJ02 coordinates, simplified to reduce file size. Suitable for visualization, region filtering and web development — not for survey-grade use. Download the WGS84 variant if you need standard GPS coordinates. Shapefiles are written as WGS84 with a .prj, and attributes are UTF-8 encoded.",
  },
};

/** 坐标转换遍历（GCJ02→WGS84 或反向） */
function transformPositions(geom: Feature["geometry"], fn: (lng: number, lat: number) => { lng: number; lat: number }): Feature["geometry"] {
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
    return { ...geom, geometries: geom.geometries.map((g) => transformPositions(g, fn)!) };
  }
  return { ...geom, coordinates: walk((geom as { coordinates: unknown }).coordinates) as never };
}

/** 计算多边形面积与周长（输入 WGS84 坐标） */
function measurePolygon(feature: Feature): { area: number; perimeter: number } {
  let area = 0;
  let perimeter = 0;
  const ringStats = (ring: Position[]) => {
    const pts = ring.map(([lng, lat]) => ({ lng, lat }));
    area += sphericalArea(pts);
    for (let i = 0; i < pts.length - 1; i++) {
      perimeter += haversine(pts[i], pts[i + 1]);
    }
  };
  const walkPolygon = (rings: Position[][]) => {
    if (rings.length) ringStats(rings[0]); // 只算外环
  };
  const geom = feature.geometry;
  if (!geom) return { area: 0, perimeter: 0 };
  if (geom.type === "Polygon") walkPolygon(geom.coordinates);
  if (geom.type === "MultiPolygon") geom.coordinates.forEach(walkPolygon);
  return { area, perimeter };
}

/** GeoJSON → 简单 KML */
function toKml(feature: Feature, name: string): string {
  const coordStr = (ring: Position[]) =>
    ring.map(([lng, lat]) => `${lng},${lat},0`).join(" ");
  const polygons: string[] = [];
  const walkPolygon = (rings: Position[][]) => {
    const [outer, ...inners] = rings;
    if (!outer) return;
    polygons.push(
      `<Polygon><outerBoundaryIs><LinearRing><coordinates>${coordStr(outer)}</coordinates></LinearRing></outerBoundaryIs>` +
        inners
          .map(
            (r) =>
              `<innerBoundaryIs><LinearRing><coordinates>${coordStr(r)}</coordinates></LinearRing></innerBoundaryIs>`
          )
          .join("") +
        `</Polygon>`
    );
  };
  const geom = feature.geometry;
  if (geom?.type === "Polygon") walkPolygon(geom.coordinates);
  if (geom?.type === "MultiPolygon") geom.coordinates.forEach(walkPolygon);
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <Placemark>
      <name>${name}</name>
      ${polygons.join("\n      ")}
    </Placemark>
  </Document>
</kml>`;
}

export function BoundaryViewer({ adcode, name }: { adcode: number; name: string }) {
  const t = useT(copy);
  const [feature, setFeature] = useState<Feature | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string>("");
  const [baseMap, setBaseMap] = useState<BasemapId>("amap"); // GCJ02 数据默认配高德底图，零偏移
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const baseMapRef = useRef(baseMap);
  baseMapRef.current = baseMap;
  // 记录地图当前实际加载的底图，避免重复 setStyle（重复重建会清空自定义图层且难以及时恢复）
  const loadedBasemapRef = useRef<BasemapId | null>(null);

  // 加载边界数据
  useEffect(() => {
    let cancelled = false;
    fetch(`/boundaries/${adcode}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((f: Feature) => {
        if (!cancelled) setFeature(f);
      })
      .catch(() => {
        if (!cancelled) setError(t.loadError);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adcode]);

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
      // 调试钩子：方便排查图层/数据状态
      (window as unknown as Record<string, unknown>).__boundaryMap = map;
      map.addControl(new maplibregl.NavigationControl(), "top-right");
      // 不依赖 load 事件（瓦片加载慢/失败时 load 可能迟迟不触发），
      // 用 styledata + 定时重试确保图层尽早挂上
      const ensureLayers = () => {
        if (cancelled) return false;
        try {
          if (!map.getSource("boundary")) {
            map.addSource("boundary", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          }
          if (!map.getLayer("boundary-fill")) {
            map.addLayer({
              id: "boundary-fill",
              type: "fill",
              source: "boundary",
              paint: { "fill-color": "#0891b2", "fill-opacity": 0.2 },
            });
          }
          if (!map.getLayer("boundary-line")) {
            map.addLayer({
              id: "boundary-line",
              type: "line",
              source: "boundary",
              paint: { "line-color": "#0e7490", "line-width": 3 },
            });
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
      ensureWithRetry(20); // 最多重试约 6 秒
    })();
    return () => {
      cancelled = true; // cancelled 已阻止所有重试与回调继续执行
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 底图切换：仅在底图真的变化时重建样式（styledata 在新样式未就绪时就会触发，
  // 必须等 style.loaded() 后再加 source/layer，否则静默失败导致矢量不显示）
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (loadedBasemapRef.current === baseMap) return;
    loadedBasemapRef.current = baseMap;
    map.setStyle(basemapStyleFor(baseMap));
    const restore = () => {
      try {
        if (!map.getSource("boundary")) {
          map.addSource("boundary", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          map.addLayer({
            id: "boundary-fill",
            type: "fill",
            source: "boundary",
            paint: { "fill-color": "#0891b2", "fill-opacity": 0.2 },
          });
          map.addLayer({
            id: "boundary-line",
            type: "line",
            source: "boundary",
            paint: { "line-color": "#0e7490", "line-width": 3 },
          });
        }
      } catch {
        /* style 尚未就绪时忽略，idle 时会重试 */
      }
      syncRef.current();
    };
    map.once("idle", restore);
    // 兜底：瓦片加载慢/失败时 idle 可能迟迟不触发，2 秒后强制恢复一次
    const timer = setTimeout(() => {
      if (!map.getSource("boundary")) restore();
    }, 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseMap, mapReady]);

  // 数据写入：GCJ02 数据在 amap 底图直接用，OSM 底图转 WGS84
  const sync = () => {
    const map = mapRef.current;
    if (!map || !mapReady || !feature) return;
    const toWgs = baseMap === "osm";
    const shown = toWgs
      ? ({ ...feature, geometry: transformPositions(feature.geometry, gcj02ToWgs84) } as Feature)
      : feature;
    const src = map.getSource("boundary") as GeoJSONSource | undefined;
    src?.setData({ type: "FeatureCollection", features: [shown] });
  };
  const syncRef = useRef(sync);
  syncRef.current = sync;

  useEffect(() => {
    sync();
    // fit bounds
    const map = mapRef.current;
    if (!map || !feature) return;
    let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
    const walk = (coords: unknown): void => {
      if (typeof (coords as number[])[0] === "number") {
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
        map.fitBounds([minLng, minLat, maxLng, maxLat], { padding: 40, maxZoom: 10 });
      } catch {
        /* ignore */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feature, baseMap, mapReady]);

  // 面积/周长（转换到 WGS84 后量算更真实——GCJ02 偏移是非线性的，但差异在百米级，对省级面积影响可忽略；
  // 严格起见用 WGS84 计算）
  const stats = useMemo(() => {
    if (!feature) return null;
    const wgsFeature = {
      ...feature,
      geometry: transformPositions(feature.geometry, gcj02ToWgs84),
    } as Feature;
    return measurePolygon(wgsFeature);
  }, [feature]);

  // 下载
  const downloadTextFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    downloadBlob(blob, filename);
  };

  const dlGeojson = (toWgs: boolean) => {
    if (!feature) return;
    const out = toWgs
      ? { ...feature, geometry: transformPositions(feature.geometry, gcj02ToWgs84) }
      : feature;
    downloadTextFile(
      JSON.stringify(out),
      `${adcode}-${toWgs ? "wgs84" : "gcj02"}.geojson`,
      "application/geo+json"
    );
  };

  const dlShp = async () => {
    if (!feature || busy) return;
    setBusy("shp");
    try {
      // SHP 以 WGS84 写入（GIS 软件标准做法）
      const wgsFeature = {
        ...feature,
        properties: { ...(feature.properties ?? {}), adcode, name },
        geometry: transformPositions(feature.geometry, gcj02ToWgs84),
      } as Feature;
      const fc: FeatureCollection = { type: "FeatureCollection", features: [wgsFeature] };
      const result = await geojsonToShpZip(fc, String(adcode));
      downloadBlob(result.blob, `${adcode}-wgs84-shapefile.zip`);
    } finally {
      setBusy("");
    }
  };

  const dlKml = () => {
    if (!feature) return;
    // KML 标准坐标系 WGS84
    const wgsFeature = {
      ...feature,
      geometry: transformPositions(feature.geometry, gcj02ToWgs84),
    } as Feature;
    downloadTextFile(toKml(wgsFeature, name), `${adcode}-wgs84.kml`, "application/vnd.google-earth.kml+xml");
  };

  return (
    <div className="space-y-5">
      {/* 地图 */}
      <div className="relative h-[26rem] w-full overflow-hidden rounded-lg border border-slate-200">
        <div ref={containerRef} className="h-full w-full" />
        <BasemapSwitcher value={baseMap} onChange={setBaseMap} />
        {!feature && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60">
            <p className="text-sm text-slate-500">{t.loading}</p>
          </div>
        )}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* 统计信息 */}
      {stats && stats.area > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
            {t.areaLabel} {(stats.area / 1e6).toLocaleString(undefined, { maximumFractionDigits: 0 })} km²
          </span>
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
            {t.perimeterLabel} {(stats.perimeter / 1000).toLocaleString(undefined, { maximumFractionDigits: 0 })} km
          </span>
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
            {t.adcodeLabel} {adcode}
          </span>
        </div>
      )}

      {/* 下载区 */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="mb-3 text-sm font-medium text-slate-700">{t.downloadTitle}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => dlGeojson(false)} disabled={!feature} className="btn-primary disabled:opacity-40">
            {t.dlGeojsonGcj}
          </button>
          <button type="button" onClick={() => dlGeojson(true)} disabled={!feature} className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40">
            {t.dlGeojsonWgs}
          </button>
          <button type="button" onClick={dlShp} disabled={!feature || busy === "shp"} className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40">
            {busy === "shp" ? t.converting : t.dlShp}
          </button>
          <button type="button" onClick={dlKml} disabled={!feature} className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40">
            {t.dlKml}
          </button>
        </div>
      </div>

      {/* 说明 */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-700">{t.noteTitle}</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">{t.noteBody}</p>
      </div>
    </div>
  );
}
