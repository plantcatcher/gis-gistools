"use client";

// 地图交互式测距 / 测面：在地图上连点测距、圈地测面。
// 内部坐标统一 WGS84；底图切换时按底图坐标系换算绘制。
// 分享链接携带测量点（URL hash），打开即还原。
import { useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { FeatureCollection, Feature, Position } from "geojson";
import type { GeoJSONSource } from "maplibre-gl";
import { BASEMAPS, basemapStyleFor, type BasemapId } from "@/lib/basemap";
import { wgs84ToGcj02, gcj02ToWgs84 } from "@/lib/coord/transform";
import { haversine, sphericalArea, areaUnitFactors } from "@/lib/geo";
import { BasemapSwitcher } from "@/components/BasemapSwitcher";
import { ShareButton } from "@/components/ShareButton";
import { readHashState } from "@/lib/share";
import { useT } from "@/components/LangProvider";
import { loadMaplibre } from "@/lib/maplibre";

type Mode = "distance" | "area";
type Pt = { lng: number; lat: number };

const copy = {
  zh: {
    intro:
      "在地图上单击添加测量点，双击或点击「完成」结束当前测量；可继续点击开始新的一段。测距模式显示分段与总长度，测面模式显示周长与面积。",
    modeDistance: "测距",
    modeArea: "测面",
    undo: "撤销上一点",
    finish: "完成",
    clear: "清空",
    totalLength: "总长度",
    segments: (n: number) => `${n} 段`,
    perimeter: "周长",
    area: "面积",
    hintEmpty: "在地图上单击开始测量",
    hintNeedPoints: (n: number) => `还需至少 ${n} 个点`,
    points: (n: number) => `测量点 ${n} 个`,
    unitKm: "千米",
    unitM: "米",
    unitMile: "英里",
    areaUnits: [
      ["m2", "平方米"],
      ["km2", "平方千米"],
      ["mu", "亩"],
      ["ha", "公顷"],
      ["acre", "英亩"],
    ] as [keyof typeof areaUnitFactors, string][],
    noteArea: "面积按球面多边形公式计算，适用于宏观地块估算。",
  },
  en: {
    intro:
      "Click on the map to add measurement points; double-click or press Finish to end the current measurement, then keep clicking to start a new one. Distance mode shows segment and total lengths; area mode shows perimeter and area.",
    modeDistance: "Distance",
    modeArea: "Area",
    undo: "Undo point",
    finish: "Finish",
    clear: "Clear",
    totalLength: "Total length",
    segments: (n: number) => `${n} segments`,
    perimeter: "Perimeter",
    area: "Area",
    hintEmpty: "Click on the map to start measuring",
    hintNeedPoints: (n: number) => `Need at least ${n} more point(s)`,
    points: (n: number) => `${n} points`,
    unitKm: "km",
    unitM: "m",
    unitMile: "mi",
    areaUnits: [
      ["m2", "m²"],
      ["km2", "km²"],
      ["mu", "mu"],
      ["ha", "hectares"],
      ["acre", "acres"],
    ] as [keyof typeof areaUnitFactors, string][],
    noteArea: "Area uses the spherical polygon formula, suitable for macro-scale parcel estimates.",
  },
};

type ShareState = { m: Mode; p: [number, number][] };

function fmtLen(meters: number, unit: "m" | "km" | "mi"): string {
  const v = unit === "km" ? meters / 1000 : unit === "mi" ? meters / 1609.344 : meters;
  return v >= 100 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toFixed(3);
}

export function MapMeasure() {
  const t = useT(copy);
  const [mode, setMode] = useState<Mode>("distance");
  // finished: 已完成的各段测量；current: 正在绘制的一段
  const [finished, setFinished] = useState<Pt[][]>([]);
  const [current, setCurrent] = useState<Pt[]>([]);
  const [baseMap, setBaseMap] = useState<BasemapId>("osm");
  const [lenUnit, setLenUnit] = useState<"m" | "km" | "mi">("km");
  const [areaUnit, setAreaUnit] = useState<keyof typeof areaUnitFactors>("km2");

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const libRef = useRef<typeof import("maplibre-gl") | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const baseMapRef = useRef(baseMap);
  baseMapRef.current = baseMap;
  // 用 ref 让 click 处理器读到最新状态（handler 注册一次）
  const currentRef = useRef(current);
  currentRef.current = current;

  // 首次挂载：读取分享链接中的测量点
  useEffect(() => {
    const shared = readHashState<ShareState>();
    if (shared && Array.isArray(shared.p) && shared.p.length) {
      if (shared.m === "area" || shared.m === "distance") setMode(shared.m);
      const pts = shared.p
        .filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
        .map(([lng, lat]) => ({ lng, lat }));
      if (pts.length) setFinished([pts]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 创建地图
  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;
    (async () => {
      const maplibregl = await loadMaplibre();
      if (cancelled || !containerRef.current) return;
      libRef.current = maplibregl;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: basemapStyleFor(baseMapRef.current),
        center: [116.404, 39.915],
        zoom: 4,
        doubleClickZoom: false,
      });
      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl(), "top-right");

      map.on("load", () => {
        if (cancelled) return;
        map.addSource("measure", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        map.addLayer({
          id: "measure-fill",
          type: "fill",
          source: "measure",
          filter: ["==", ["geometry-type"], "Polygon"],
          paint: { "fill-color": "#0891b2", "fill-opacity": 0.15 },
        });
        map.addLayer({
          id: "measure-line",
          type: "line",
          source: "measure",
          filter: ["in", ["geometry-type"], ["literal", ["LineString", "Polygon"]]],
          paint: { "line-color": "#0891b2", "line-width": 2.5 },
        });
        map.addLayer({
          id: "measure-points",
          type: "circle",
          source: "measure",
          filter: ["==", ["geometry-type"], "Point"],
          paint: {
            "circle-radius": 4.5,
            "circle-color": "#ffffff",
            "circle-stroke-color": "#0891b2",
            "circle-stroke-width": 2,
          },
        });
        setMapReady(true);
      });

      const addPoint = (lngLat: { lng: number; lat: number }) => {
        const coord = BASEMAPS[baseMapRef.current].coord;
        const wgs = coord === "GCJ02" ? gcj02ToWgs84(lngLat.lng, lngLat.lat) : lngLat;
        const cur = currentRef.current;
        // 当前段在测面模式下闭合双击产生的重复点会干扰面积，点击去重（相邻同点忽略）
        const last = cur[cur.length - 1];
        if (last && Math.abs(last.lng - wgs.lng) < 1e-9 && Math.abs(last.lat - wgs.lat) < 1e-9) return;
        setCurrent([...cur, { lng: wgs.lng, lat: wgs.lat }]);
      };
      map.on("click", (e) => addPoint({ lng: e.lngLat.lng, lat: e.lngLat.lat }));
      map.on("dblclick", (e) => {
        e.preventDefault();
        finishCurrentRef.current();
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

  // 切换底图：重建样式时保留 measure 源与图层
  const firstStyleRef = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (firstStyleRef.current) {
      firstStyleRef.current = false;
      return;
    }
    map.setStyle(basemapStyleFor(baseMap));
    map.once("styledata", () => {
      if (!map.getSource("measure")) {
        map.addSource("measure", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        map.addLayer({
          id: "measure-fill",
          type: "fill",
          source: "measure",
          filter: ["==", ["geometry-type"], "Polygon"],
          paint: { "fill-color": "#0891b2", "fill-opacity": 0.15 },
        });
        map.addLayer({
          id: "measure-line",
          type: "line",
          source: "measure",
          filter: ["in", ["geometry-type"], ["literal", ["LineString", "Polygon"]]],
          paint: { "line-color": "#0891b2", "line-width": 2.5 },
        });
        map.addLayer({
          id: "measure-points",
          type: "circle",
          source: "measure",
          filter: ["==", ["geometry-type"], "Point"],
          paint: {
            "circle-radius": 4.5,
            "circle-color": "#ffffff",
            "circle-stroke-color": "#0891b2",
            "circle-stroke-width": 2,
          },
        });
        syncDataRef.current();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseMap, mapReady]);

  // 数据 → 地图（WGS84 → 底图坐标系）
  const toMap = (pt: Pt): Position => {
    const coord = BASEMAPS[baseMap].coord;
    const m = coord === "GCJ02" ? wgs84ToGcj02(pt.lng, pt.lat) : pt;
    return [m.lng, m.lat];
  };

  const buildGeoJSON = (): FeatureCollection => {
    const features: Feature[] = [];
    const lines = [...finished];
    if (current.length) lines.push(current);
    for (const seg of lines) {
      if (mode === "area" && seg.length >= 3) {
        features.push({
          type: "Feature",
          properties: {},
          geometry: {
            type: "Polygon",
            coordinates: [[...seg.map(toMap), toMap(seg[0])]],
          },
        });
      } else if (seg.length >= 2) {
        features.push({
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: seg.map(toMap) },
        });
      }
      for (const pt of seg) {
        features.push({
          type: "Feature",
          properties: {},
          geometry: { type: "Point", coordinates: toMap(pt) },
        });
      }
    }
    return { type: "FeatureCollection", features };
  };

  const syncData = () => {
    const map = mapRef.current;
    if (!map) return;
    const src = map.getSource("measure") as GeoJSONSource | undefined;
    if (src) src.setData(buildGeoJSON());
  };
  const syncDataRef = useRef(syncData);
  syncDataRef.current = syncData;

  useEffect(() => {
    syncData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, current, baseMap, mode, mapReady]);

  // 分享状态：所有测量点合并为一段（简化）或当前段
  const allPoints = useMemo(() => {
    const pts = finished.flat().concat(current);
    return pts;
  }, [finished, current]);
  const getShareState = (): ShareState => ({
    m: mode,
    p: allPoints.map((pt) => [Number(pt.lng.toFixed(7)), Number(pt.lat.toFixed(7))]),
  });

  // 撤销 / 完成 / 清空
  const finishCurrent = () => {
    const cur = currentRef.current;
    const minPts = modeRef.current === "area" ? 3 : 2;
    if (cur.length >= minPts) {
      setFinished((f) => [...f, cur]);
      setCurrent([]);
    }
  };
  const finishCurrentRef = useRef(finishCurrent);
  finishCurrentRef.current = finishCurrent;

  const undo = () => {
    if (current.length) {
      setCurrent(current.slice(0, -1));
    } else if (finished.length) {
      const last = finished[finished.length - 1];
      setFinished(finished.slice(0, -1));
      setCurrent(last.slice(0, -1));
    }
  };
  const clearAll = () => {
    setFinished([]);
    setCurrent([]);
  };

  // 计算结果
  const result = useMemo(() => {
    const segs: number[] = [];
    let total = 0;
    let area = 0;
    for (const seg of [...finished, ...(current.length ? [current] : [])]) {
      for (let i = 1; i < seg.length; i++) {
        const d = haversine(seg[i - 1], seg[i]);
        segs.push(d);
        total += d;
      }
      if (mode === "area" && seg.length >= 3) {
        total += haversine(seg[seg.length - 1], seg[0]); // 闭合边
        area += sphericalArea(seg);
      }
    }
    return { segments: segs, total, area };
  }, [finished, current, mode]);

  const lenUnits = [
    ["m", t.unitM],
    ["km", t.unitKm],
    ["mi", t.unitMile],
  ] as const;

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">{t.intro}</p>

      {/* 模式切换 + 操作按钮 */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          {(["distance", "area"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setFinished([]);
                setCurrent([]);
              }}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                mode === m
                  ? "bg-white text-brand-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {m === "distance" ? t.modeDistance : t.modeArea}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={undo}
          disabled={!current.length && !finished.length}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
        >
          {t.undo}
        </button>
        <button
          type="button"
          onClick={finishCurrent}
          disabled={current.length < (mode === "area" ? 3 : 2)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
        >
          {t.finish}
        </button>
        <button
          type="button"
          onClick={clearAll}
          disabled={!current.length && !finished.length}
          className="text-sm font-medium text-slate-500 transition hover:text-slate-700 disabled:opacity-40"
        >
          {t.clear}
        </button>
        <div className="ml-auto">
          <ShareButton getState={getShareState} />
        </div>
      </div>

      {/* 地图 */}
      <div className="relative h-[26rem] w-full overflow-hidden rounded-lg border border-slate-200">
        <div ref={containerRef} className="h-full w-full" />
        <BasemapSwitcher value={baseMap} onChange={setBaseMap} />
      </div>

      {/* 结果面板 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">
              {mode === "distance" ? t.totalLength : t.perimeter}
            </span>
            <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5">
              {lenUnits.map(([u, label]) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setLenUnit(u)}
                  className={`rounded px-2 py-0.5 text-xs font-medium transition ${
                    lenUnit === u ? "bg-brand-600 text-white" : "text-slate-500"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 font-mono text-xl font-semibold text-slate-900">
            {fmtLen(result.total, lenUnit)}
            <span className="ml-1 text-sm font-normal text-slate-500">
              {lenUnits.find(([u]) => u === lenUnit)?.[1]}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {allPoints.length ? t.points(allPoints.length) : t.hintEmpty}
            {result.segments.length > 0 && ` · ${t.segments(result.segments.length)}`}
          </p>
        </div>

        {mode === "area" && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">{t.area}</span>
              <div className="inline-flex flex-wrap rounded-md border border-slate-200 bg-white p-0.5">
                {t.areaUnits.map(([u, label]) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setAreaUnit(u)}
                    className={`rounded px-2 py-0.5 text-xs font-medium transition ${
                      areaUnit === u ? "bg-brand-600 text-white" : "text-slate-500"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2 font-mono text-xl font-semibold text-slate-900">
              {(result.area * areaUnitFactors[areaUnit]).toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}
              <span className="ml-1 text-sm font-normal text-slate-500">
                {t.areaUnits.find(([u]) => u === areaUnit)?.[1]}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">{t.noteArea}</p>
          </div>
        )}

        {mode === "distance" && result.segments.length > 0 && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">{t.segments(result.segments.length)}</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {result.segments.map((d, i) => (
                <span
                  key={i}
                  className="inline-flex rounded-md bg-white px-2 py-1 font-mono text-xs text-slate-600 ring-1 ring-slate-200"
                >
                  {i + 1}: {fmtLen(d, lenUnit)} {lenUnits.find(([u]) => u === lenUnit)?.[1]}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
