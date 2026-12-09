"use client";

// 热力图生成器：粘贴/上传 CSV（含经纬度列）或 GeoJSON 点数据，
// 浏览器端用 MapLibre heatmap 图层渲染交互式热力图。
// 支持半径/强度/透明度调节、底图切换、PNG 导出、GeoJSON 下载。
import { useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { FeatureCollection, Feature } from "geojson";
import type { GeoJSONSource } from "maplibre-gl";
import { basemapStyleFor, type BasemapId } from "@/lib/basemap";
import { wgs84ToGcj02 } from "@/lib/coord/transform";
import { readFileAsText, downloadText } from "@/lib/geo";
import { useT } from "@/components/LangProvider";
import { loadMaplibre } from "@/lib/maplibre";

const copy = {
  zh: {
    intro:
      "粘贴或上传含经纬度列的 CSV（或 GeoJSON 点数据），自动生成可交互热力图。支持权重列、半径/强度调节与 PNG 导出。浏览器端渲染，数据不上传。",
    pasteCsv: "粘贴数据",
    uploadFile: "上传文件",
    loadSample: "载入示例",
    clear: "清空",
    pastePlaceholder: "第一行为表头，需含经纬度列（自动识别 lng/lat/经度/纬度等列名），可选 weight 权重列：\nlng,lat,weight\n116.404,39.915,3\n121.474,31.230,1",
    uploadHint: "点击上传 .csv / .geojson / .json 文件",
    uploadNote: "CSV 需含经纬度列；GeoJSON 支持点要素",
    loadedFile: "已载入文件：",
    pointsCount: (n: number) => `${n} 个点`,
    renderTitle: "渲染参数",
    radius: "半径",
    intensity: "强度",
    opacity: "透明度",
    exportPng: "导出 PNG",
    exportGeojson: "下载 GeoJSON",
    errEmpty: "请输入或上传数据",
    errParse: "数据解析失败：请确认 CSV 含经纬度列，或 GeoJSON 格式正确",
    errNoPoints: "未解析出任何有效点",
    errPng: "PNG 导出失败：当前底图的瓦片不允许跨域导出，请切换到 OSM / CARTO 底图后重试",
    pngNote: "提示：导出 PNG 需要底图瓦片允许跨域访问。OSM / CARTO 底图支持导出；高德底图可能导出失败。",
    weightCol: "权重列",
    noWeight: "无（等权）",
  },
  en: {
    intro:
      "Paste or upload a CSV with longitude/latitude columns (or GeoJSON point data) to generate an interactive heatmap. Supports weight columns, radius/intensity tuning and PNG export. Rendered in your browser — data is never uploaded.",
    pasteCsv: "Paste data",
    uploadFile: "Upload file",
    loadSample: "Load sample",
    clear: "Clear",
    pastePlaceholder: "The first row is a header with lng/lat columns (auto-detected) and an optional weight column:\nlng,lat,weight\n116.404,39.915,3\n121.474,31.230,1",
    uploadHint: "Click to upload a .csv / .geojson / .json file",
    uploadNote: "CSV needs lng/lat columns; GeoJSON supports point features",
    loadedFile: "Loaded file: ",
    pointsCount: (n: number) => `${n} points`,
    renderTitle: "Render settings",
    radius: "Radius",
    intensity: "Intensity",
    opacity: "Opacity",
    exportPng: "Export PNG",
    exportGeojson: "Download GeoJSON",
    errEmpty: "Enter or upload data first",
    errParse: "Parsing failed: make sure the CSV has lng/lat columns or the GeoJSON is valid",
    errNoPoints: "No valid points parsed",
    errPng: "PNG export failed: the current basemap tiles do not allow cross-origin export. Switch to OSM / CARTO and try again",
    pngNote: "Tip: PNG export requires CORS-enabled tiles. OSM / CARTO works; AMap may fail.",
    weightCol: "Weight column",
    noWeight: "None (equal)",
  },
};

type Pt = { lng: number; lat: number; weight: number };

const SAMPLE = `lng,lat,weight
116.404,39.915,5
116.414,39.925,3
116.394,39.905,2
116.424,39.910,4
116.380,39.920,1
121.474,31.230,5
121.484,31.240,3
121.464,31.220,2
120.155,30.274,4
120.165,30.284,2
113.264,23.129,3`;

/** 常见经纬度列名（小写） */
const LNG_KEYS = ["lng", "lon", "long", "longitude", "x", "经度"];
const LAT_KEYS = ["lat", "latitude", "y", "纬度"];
const WEIGHT_KEYS = ["weight", "w", "count", "value", "权重", "数量", "值"];

function parseCsvText(text: string): { pts: Pt[]; weightName: string | null } | null {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return null;
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const lngIdx = headers.findIndex((h) => LNG_KEYS.includes(h));
  const latIdx = headers.findIndex((h) => LAT_KEYS.includes(h));
  if (lngIdx === -1 || latIdx === -1) return null;
  const wIdx = headers.findIndex((h) => WEIGHT_KEYS.includes(h));
  const pts: Pt[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split(",");
    const lng = parseFloat(cells[lngIdx]);
    const lat = parseFloat(cells[latIdx]);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
    if (lng < -180 || lng > 180 || lat < -90 || lat > 90) continue;
    const w = wIdx >= 0 ? parseFloat(cells[wIdx]) : 1;
    pts.push({ lng, lat, weight: Number.isFinite(w) && w > 0 ? w : 1 });
  }
  return { pts, weightName: wIdx >= 0 ? headers[wIdx] : null };
}

function parseGeoJSONPoints(text: string): Pt[] | null {
  try {
    const obj = JSON.parse(text);
    const pts: Pt[] = [];
    const walk = (f: Feature) => {
      if (f.geometry?.type === "Point") {
        const [lng, lat] = f.geometry.coordinates;
        const w = (f.properties as { weight?: number })?.weight;
        pts.push({ lng, lat, weight: typeof w === "number" && w > 0 ? w : 1 });
      }
    };
    if (obj.type === "FeatureCollection") obj.features.forEach(walk);
    else if (obj.type === "Feature") walk(obj);
    else return null;
    return pts.length ? pts : null;
  } catch {
    return null;
  }
}

export function HeatmapGenerator() {
  const t = useT(copy);
  const [tab, setTab] = useState<"paste" | "upload">("paste");
  const [text, setText] = useState(SAMPLE);
  const [fileName, setFileName] = useState("");
  const [points, setPoints] = useState<Pt[]>([]);
  const [error, setError] = useState("");
  const [pngError, setPngError] = useState("");
  const [baseMap, setBaseMap] = useState<BasemapId>("osm");
  const [radius, setRadius] = useState(25);
  const [intensity, setIntensity] = useState(1);
  const [opacity, setOpacity] = useState(0.85);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const baseMapRef = useRef(baseMap);
  baseMapRef.current = baseMap;
  const pointsRef = useRef(points);
  pointsRef.current = points;

  // 解析数据（自动识别 CSV / GeoJSON）
  const parseInput = (input: string) => {
    setError("");
    if (!input.trim()) {
      setError(t.errEmpty);
      setPoints([]);
      return;
    }
    // GeoJSON 优先（以 { 开头）
    if (input.trim().startsWith("{")) {
      const pts = parseGeoJSONPoints(input);
      if (!pts) {
        setError(t.errParse);
        setPoints([]);
        return;
      }
      setPoints(pts);
      return;
    }
    const parsed = parseCsvText(input);
    if (!parsed) {
      setError(t.errParse);
      setPoints([]);
      return;
    }
    if (!parsed.pts.length) {
      setError(t.errNoPoints);
      setPoints([]);
      return;
    }
    setPoints(parsed.pts);
  };

  // 防抖解析：输入变化 500ms 后自动渲染
  useEffect(() => {
    const timer = setTimeout(() => parseInput(text), 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const handleFile = async (file: File) => {
    try {
      const content = await readFileAsText(file);
      setText(content);
      setFileName(file.name);
    } catch {
      setError(t.errParse);
    }
  };

  // 初始化地图（preserveDrawingBuffer 以便导出 PNG）
  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;
    (async () => {
      const maplibregl = await loadMaplibre();
      if (cancelled || !containerRef.current) return;
      const map = new maplibregl.Map({
        container: containerRef.current,
        style: basemapStyleFor(baseMapRef.current),
        center: [110, 35],
        zoom: 3,
        // PNG 导出需要保留 drawing buffer；运行时支持但类型定义缺失
        preserveDrawingBuffer: true,
      } as unknown as ConstructorParameters<typeof maplibregl.Map>[0]);
      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl(), "top-right");
      map.on("load", () => {
        if (cancelled) return;
        map.addSource("heat", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        map.addLayer({
          id: "heat-layer",
          type: "heatmap",
          source: "heat",
          paint: {
            "heatmap-weight": ["interpolate", ["linear"], ["get", "weight"], 0, 0, 5, 1],
            "heatmap-intensity": 1,
            "heatmap-radius": 25,
            "heatmap-opacity": 0.85,
            "heatmap-color": [
              "interpolate", ["linear"], ["heatmap-density"],
              0, "rgba(33,102,172,0)",
              0.2, "rgb(103,169,207)",
              0.4, "rgb(209,229,240)",
              0.6, "rgb(253,219,199)",
              0.8, "rgb(239,138,98)",
              1, "rgb(178,24,43)",
            ],
          },
        });
        map.addLayer({
          id: "heat-points",
          type: "circle",
          source: "heat",
          minzoom: 9,
          paint: {
            "circle-radius": 2.5,
            "circle-color": "rgba(178,24,43,0.5)",
          },
        });
        setMapReady(true);
      });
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

  // 底图切换：重建样式与图层
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.setStyle(basemapStyleFor(baseMap));
    map.once("styledata", () => {
      if (!map.getSource("heat")) {
        map.addSource("heat", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        map.addLayer({
          id: "heat-layer",
          type: "heatmap",
          source: "heat",
          paint: {
            "heatmap-weight": ["interpolate", ["linear"], ["get", "weight"], 0, 0, 5, 1],
            "heatmap-intensity": intensity,
            "heatmap-radius": radius,
            "heatmap-opacity": opacity,
            "heatmap-color": [
              "interpolate", ["linear"], ["heatmap-density"],
              0, "rgba(33,102,172,0)",
              0.2, "rgb(103,169,207)",
              0.4, "rgb(209,229,240)",
              0.6, "rgb(253,219,199)",
              0.8, "rgb(239,138,98)",
              1, "rgb(178,24,43)",
            ],
          },
        });
        map.addLayer({
          id: "heat-points",
          type: "circle",
          source: "heat",
          minzoom: 9,
          paint: { "circle-radius": 2.5, "circle-color": "rgba(178,24,43,0.5)" },
        });
      }
      syncRef.current(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseMap, mapReady]);

  // 数据与参数同步
  const buildFc = (): FeatureCollection => {
    const toMap = baseMap === "amap" ? wgs84ToGcj02 : (lng: number, lat: number) => ({ lng, lat });
    return {
      type: "FeatureCollection",
      features: pointsRef.current.map((p) => {
        const m = toMap(p.lng, p.lat);
        return {
          type: "Feature",
          properties: { weight: p.weight },
          geometry: { type: "Point", coordinates: [m.lng, m.lat] },
        };
      }),
    };
  };

  const fittedRef = useRef(false);
  const sync = (refit = false) => {
    const map = mapRef.current;
    if (!map) return;
    const src = map.getSource("heat") as GeoJSONSource | undefined;
    if (!src) return;
    src.setData(buildFc());
    // 渲染参数
    map.setPaintProperty("heat-layer", "heatmap-radius", radius);
    map.setPaintProperty("heat-layer", "heatmap-intensity", intensity);
    map.setPaintProperty("heat-layer", "heatmap-opacity", opacity);
    // 首次有数据时 fit bounds
    if ((refit || !fittedRef.current) && pointsRef.current.length) {
      let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
      const toMap = baseMap === "amap" ? wgs84ToGcj02 : (lng: number, lat: number) => ({ lng, lat });
      for (const p of pointsRef.current) {
        const m = toMap(p.lng, p.lat);
        minLng = Math.min(minLng, m.lng);
        maxLng = Math.max(maxLng, m.lng);
        minLat = Math.min(minLat, m.lat);
        maxLat = Math.max(maxLat, m.lat);
      }
      try {
        map.fitBounds([minLng, minLat, maxLng, maxLat], { padding: 60, maxZoom: 10 });
        fittedRef.current = true;
      } catch {
        /* ignore */
      }
    }
  };
  const syncRef = useRef(sync);
  syncRef.current = sync;

  useEffect(() => {
    sync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, radius, intensity, opacity, mapReady, baseMap]);

  // PNG 导出
  const exportPng = () => {
    setPngError("");
    const map = mapRef.current;
    if (!map) return;
    try {
      const canvas = map.getCanvas();
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = "heatmap.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      setPngError(t.errPng);
    }
  };

  const exportGeojson = () => {
    if (!points.length) return;
    const fc: FeatureCollection = {
      type: "FeatureCollection",
      features: points.map((p) => ({
        type: "Feature",
        properties: { weight: p.weight },
        geometry: { type: "Point", coordinates: [p.lng, p.lat] },
      })),
    };
    downloadText(JSON.stringify(fc, null, 2), "heatmap-points.geojson", "application/geo+json");
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">{t.intro}</p>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* 左侧：数据输入 */}
        <div className="space-y-3 lg:col-span-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {(["paste", "upload"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                  tab === key ? "bg-white text-brand-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {key === "paste" ? t.pasteCsv : t.uploadFile}
              </button>
            ))}
          </div>

          {tab === "paste" && (
            <div className="space-y-2">
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setText(SAMPLE)}
                  className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
                >
                  {t.loadSample}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setText("");
                    setPoints([]);
                    fittedRef.current = false;
                  }}
                  className="text-xs font-medium text-slate-500 transition hover:text-slate-700"
                >
                  {t.clear}
                </button>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t.pastePlaceholder}
                spellCheck={false}
                className="input-field h-64 font-mono text-xs"
              />
            </div>
          )}

          {tab === "upload" && (
            <div className="space-y-3">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-brand-400 hover:bg-brand-50">
                <svg className="h-8 w-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 7.5m0 0L7.5 12M12 7.5V21" />
                </svg>
                <p className="mt-3 text-sm font-medium text-slate-700">{t.uploadHint}</p>
                <p className="mt-1 text-xs text-slate-400">{t.uploadNote}</p>
                <input
                  type="file"
                  accept=".csv,.txt,.geojson,.json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                    e.target.value = "";
                  }}
                />
              </label>
              {fileName && (
                <p className="text-xs text-slate-500">
                  {t.loadedFile}
                  <span className="font-medium text-slate-700">{fileName}</span>
                </p>
              )}
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}
          {points.length > 0 && (
            <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
              {t.pointsCount(points.length)}
            </span>
          )}

          {/* 渲染参数 */}
          <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">{t.renderTitle}</p>
            {(
              [
                { label: t.radius, value: radius, set: setRadius, min: 5, max: 60, step: 1 },
                { label: t.intensity, value: intensity, set: setIntensity, min: 0.2, max: 3, step: 0.1 },
                { label: t.opacity, value: opacity, set: setOpacity, min: 0.2, max: 1, step: 0.05 },
              ] as const
            ).map((ctl) => (
              <label key={ctl.label} className="block">
                <span className="mb-1 flex justify-between text-xs text-slate-500">
                  <span>{ctl.label}</span>
                  <span className="font-mono">{ctl.value}</span>
                </span>
                <input
                  type="range"
                  min={ctl.min}
                  max={ctl.max}
                  step={ctl.step}
                  value={ctl.value}
                  onChange={(e) => ctl.set(parseFloat(e.target.value))}
                  className="w-full accent-brand-600"
                />
              </label>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exportPng} disabled={!points.length} className="btn-primary disabled:opacity-40">
              {t.exportPng}
            </button>
            <button
              type="button"
              onClick={exportGeojson}
              disabled={!points.length}
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              {t.exportGeojson}
            </button>
          </div>
          {pngError && <p className="text-sm text-red-600">{pngError}</p>}
          <p className="text-xs text-slate-400">{t.pngNote}</p>
        </div>

        {/* 右侧：地图 */}
        <div className="relative h-[32rem] overflow-hidden rounded-lg border border-slate-200 lg:col-span-3">
          <div ref={containerRef} className="h-full w-full" />
          <div className="absolute left-3 top-3 z-10 inline-flex overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            {(["osm", "amap"] as BasemapId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setBaseMap(id);
                  fittedRef.current = false;
                }}
                className={`px-3 py-1.5 text-xs font-medium transition ${
                  baseMap === id ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {id === "osm" ? "OSM / CARTO" : "高德"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
