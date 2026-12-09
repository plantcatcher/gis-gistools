"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Feature, FeatureCollection, GeoJSON } from "geojson";
import type { Map as MlMap, GeoJSONSource, MapMouseEvent } from "maplibre-gl";
import {
  parseGeoJSON,
  stringifyGeoJSON,
  downloadText,
  readFileAsText,
  geometryStats,
} from "@/lib/geo";
import { loadMaplibre } from "@/lib/maplibre";
import { BASEMAPS, basemapStyleFor, swapBasemap, type BasemapId } from "@/lib/basemap";
import { transformGeoJSON, gcj02ToWgs84 } from "@/lib/coord/transform";
import { BasemapSwitcher } from "@/components/BasemapSwitcher";
import { useLang, useT } from "@/components/LangProvider";

type Mode = "select" | "point" | "line" | "polygon";

const copy = {
  zh: {
    select: "选择",
    drawPoint: "画点",
    drawLine: "画线",
    drawPolygon: "画面",
    finishDrawing: "完成绘制",
    undoVertex: "撤销顶点",
    cancel: "取消",
    draftHint: (kind: "line" | "polygon", n: number) =>
      `${kind === "line" ? "线" : "面"}：已 ${n} 点，点击地图加顶点`,
    deleteSelected: "删除选中",
    clearAll: "清空全部",
    clickToPlace: "点击地图任意位置放置一个点要素。",
    featureProperties: "要素属性",
    nameLabel: "名称 (name)",
    featureNamePlaceholder: "要素名称",
    deleteField: "删除字段",
    addField: "＋ 添加字段",
    geometryType: (type: string) => `几何类型：${type}`,
    selectModeHint: "切换到「选择」模式，点击要素可编辑其属性。",
    importGeoJson: "导入 GeoJSON",
    importPlaceholder: "粘贴 GeoJSON（Feature / FeatureCollection / 纯几何体）",
    parseAndLoad: "解析载入",
    uploadFile: "上传文件",
    exportAndStats: "导出与统计",
    downloadGeoJson: "下载 .geojson",
    copied: "已复制 ✓",
    copy: "复制",
    totalFeatures: (n: number) => `共 ${n} 个要素`,
    statsSeparator: "，",
    lineMinVertices: "线至少需要 2 个顶点",
    polygonMinVertices: "面至少需要 3 个顶点",
    parseInvalid: "无法解析 GeoJSON，请检查格式",
    invalidFile: "文件不是有效的 GeoJSON",
    readFailed: "文件读取失败",
    copyFailed: "复制失败（浏览器可能未授权剪贴板）",
    defaultFieldKey: "字段",
  },
  en: {
    select: "Select",
    drawPoint: "Draw point",
    drawLine: "Draw line",
    drawPolygon: "Draw polygon",
    finishDrawing: "Finish drawing",
    undoVertex: "Undo vertex",
    cancel: "Cancel",
    draftHint: (kind: "line" | "polygon", n: number) =>
      `${kind === "line" ? "Line" : "Polygon"}: ${n} points, click the map to add vertices`,
    deleteSelected: "Delete selected",
    clearAll: "Clear all",
    clickToPlace: "Click anywhere on the map to place a point feature.",
    featureProperties: "Feature properties",
    nameLabel: "Name (name)",
    featureNamePlaceholder: "Feature name",
    deleteField: "Delete field",
    addField: "＋ Add field",
    geometryType: (type: string) => `Geometry type: ${type}`,
    selectModeHint: "Switch to Select mode and click a feature to edit its properties.",
    importGeoJson: "Import GeoJSON",
    importPlaceholder: "Paste GeoJSON (Feature / FeatureCollection / bare geometry)",
    parseAndLoad: "Parse & load",
    uploadFile: "Upload file",
    exportAndStats: "Export & stats",
    downloadGeoJson: "Download .geojson",
    copied: "Copied ✓",
    copy: "Copy",
    totalFeatures: (n: number) => `${n} features in total`,
    statsSeparator: ", ",
    lineMinVertices: "A line needs at least 2 vertices",
    polygonMinVertices: "A polygon needs at least 3 vertices",
    parseInvalid: "Unable to parse GeoJSON. Check the format.",
    invalidFile: "The file is not valid GeoJSON",
    readFailed: "Failed to read the file",
    copyFailed: "Copy failed (clipboard permission may be denied)",
    defaultFieldKey: "field",
  },
};

function featureName(kind: Mode, n: number, lang: "zh" | "en"): string {
  if (lang === "zh") {
    return kind === "point" ? `点 ${n}` : kind === "line" ? `线 ${n}` : `面 ${n}`;
  }
  return kind === "point" ? `Point ${n}` : kind === "line" ? `Line ${n}` : `Polygon ${n}`;
}

let _idSeq = 0;
function newId(): string {
  _idSeq += 1;
  return `f${Date.now().toString(36)}_${_idSeq}`;
}
function withId(f: Feature, id: string): Feature {
  return { ...f, properties: { ...(f.properties ?? {}), __id: id } };
}

const PRIMARY = "rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-40";
const GHOST = "rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-40";

export function GeoJsonEditor() {
  const lang = useLang();
  const t = useT(copy);
  const langRef = useRef(lang);
  langRef.current = lang;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const baseMapRef = useRef<BasemapId>("osm");
  const firstStyleRef = useRef(true);
  // 编辑器图层就绪标记：load 只触发一次，期间瓦片仍在加载 loaded() 恒为 false，
  // 更新效果一律以该标记为准，避免丢更新
  const readyRef = useRef(false);
  const [baseMap, setBaseMap] = useState<BasemapId>("osm");
  baseMapRef.current = baseMap;

  const [mode, setMode] = useState<Mode>("select");
  const [features, setFeatures] = useState<Feature[]>([]);
  const [draft, setDraft] = useState<number[][] | null>(null);
  const [cursor, setCursor] = useState<[number, number] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [importText, setImportText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [fileHover, setFileHover] = useState(false);

  // 供地图事件回调读取最新状态
  const modeRef = useRef(mode);
  const featuresRef = useRef(features);
  const draftRef = useRef(draft);
  const selectedRef = useRef(selectedId);
  modeRef.current = mode;
  featuresRef.current = features;
  draftRef.current = draft;
  selectedRef.current = selectedId;

  const addFeature = useCallback((f: Feature) => {
    setFeatures((prev) => [...prev, withId(f, newId())]);
  }, []);

  const finishDraft = useCallback(() => {
    const d = draftRef.current;
    const m = modeRef.current;
    if (!d || d.length === 0) {
      setDraft(null);
      setCursor(null);
      return;
    }
    if (m === "line" && d.length < 2) {
      setError(t.lineMinVertices);
      return;
    }
    if (m === "polygon" && d.length < 3) {
      setError(t.polygonMinVertices);
      return;
    }
    const n = featuresRef.current.length + 1;
    if (m === "line") {
      addFeature({ type: "Feature", properties: { name: featureName("line", n, langRef.current) }, geometry: { type: "LineString", coordinates: d } });
    } else {
      const closed = [...d, d[0]];
      addFeature({ type: "Feature", properties: { name: featureName("polygon", n, langRef.current) }, geometry: { type: "Polygon", coordinates: [closed] } });
    }
    setDraft(null);
    setCursor(null);
    setError(null);
  }, [addFeature, t]);

  const undoDraft = useCallback(() => {
    setDraft((prev) => (prev && prev.length > 0 ? prev.slice(0, -1) : null));
  }, []);

  const cancelDraft = useCallback(() => {
    setDraft(null);
    setCursor(null);
  }, []);

  const deleteSelected = useCallback(() => {
    const id = selectedRef.current;
    if (!id) return;
    setFeatures((prev) => prev.filter((f) => (f.properties?.__id as string) !== id));
    setSelectedId(null);
  }, []);

  const clearAll = useCallback(() => {
    setFeatures([]);
    setDraft(null);
    setCursor(null);
    setSelectedId(null);
    setError(null);
  }, []);

  const updateSelectedProps = useCallback((props: Record<string, unknown>) => {
    const id = selectedRef.current;
    if (!id) return;
    setFeatures((prev) =>
      prev.map((f) => ((f.properties?.__id as string) === id ? { ...f, properties: { ...props, __id: id } } : f))
    );
  }, []);

  const cleanFC = useCallback((): FeatureCollection => {
    return {
      type: "FeatureCollection",
      features: features.map((f) => {
        const { __id, ...rest } = (f.properties ?? {}) as Record<string, unknown> & { __id?: string };
        return { ...f, properties: rest };
      }),
    };
  }, [features]);

  const doImport = useCallback(() => {
    const text = importText.trim();
    if (!text) return;
    const fc = parseGeoJSON(text);
    if (!fc) {
      setError(t.parseInvalid);
      return;
    }
    setFeatures(fc.features.map((f) => withId(f, newId())));
    setSelectedId(null);
    setError(null);
  }, [importText, t]);

  const onFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      setImportText(text);
      const fc = parseGeoJSON(text);
      if (!fc) {
        setError(t.invalidFile);
        return;
      }
      setFeatures(fc.features.map((f) => withId(f, newId())));
      setSelectedId(null);
      setError(null);
    } catch {
      setError(t.readFailed);
    }
  }, [t]);

  const doExport = useCallback(() => {
    downloadText(stringifyGeoJSON(cleanFC()), "edited.geojson", "application/geo+json");
  }, [cleanFC]);

  const doCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(stringifyGeoJSON(cleanFC()));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError(t.copyFailed);
    }
  }, [cleanFC, t]);

  // 初始化地图
  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    (async () => {
      const maplibregl = await loadMaplibre();
      if (cancelled || !containerRef.current) return;
      const initialBasemap = baseMapRef.current;
      const map = new maplibregl.Map({
        container: containerRef.current,
        style: basemapStyleFor(baseMapRef.current),
        center: [116.404, 39.915],
        zoom: 4,
      });
      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl(), "top-right");

      map.on("load", () => {
        if (cancelled) return;
        map.addSource("editor-data", { type: "geojson", data: { type: "FeatureCollection", features: featuresRef.current } });
        map.addSource("editor-selected", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        map.addSource("editor-draft", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        map.addSource("editor-draft-pts", { type: "geojson", data: { type: "FeatureCollection", features: [] } });

        const base: { id: string; type: "fill" | "line" | "circle"; paint: Record<string, unknown> }[] = [
          { id: "editor-fill", type: "fill", paint: { "fill-color": "#4f46e5", "fill-opacity": 0.25 } },
          { id: "editor-line", type: "line", paint: { "line-color": "#4f46e5", "line-width": 2 } },
          { id: "editor-circle", type: "circle", paint: { "circle-radius": 5, "circle-color": "#4f46e5", "circle-stroke-color": "#fff", "circle-stroke-width": 1.5 } },
        ];
        base.forEach((l) => map.addLayer({ ...l, source: "editor-data" } as never));

        map.addLayer({ id: "editor-sel-line", type: "line", source: "editor-selected", paint: { "line-color": "#f59e0b", "line-width": 3 } } as never);
        map.addLayer({ id: "editor-sel-fill", type: "fill", source: "editor-selected", paint: { "fill-color": "#f59e0b", "fill-opacity": 0.15 } } as never);
        map.addLayer({ id: "editor-draft-line", type: "line", source: "editor-draft", paint: { "line-color": "#10b981", "line-width": 2, "line-dasharray": [2, 2] } } as never);
        map.addLayer({ id: "editor-draft-fill", type: "fill", source: "editor-draft", paint: { "fill-color": "#10b981", "fill-opacity": 0.15 } } as never);
        map.addLayer({ id: "editor-draft-pts", type: "circle", source: "editor-draft-pts", paint: { "circle-radius": 4, "circle-color": "#10b981", "circle-stroke-color": "#fff", "circle-stroke-width": 1 } } as never);
        readyRef.current = true;
        // 加载期间已切换底图时（切换效果被跳过）在这里补齐
        if (baseMapRef.current !== initialBasemap) swapBasemap(map, baseMapRef.current);
      });

      map.on("click", (e: MapMouseEvent) => {
        const m = modeRef.current;
        // 地图点击坐标为当前底图坐标系，统一转回 WGS84 存入 state
        const rawCoord = BASEMAPS[baseMapRef.current].coord;
        const wgs = rawCoord === "GCJ02" ? gcj02ToWgs84(e.lngLat.lng, e.lngLat.lat) : { lng: e.lngLat.lng, lat: e.lngLat.lat };
        const ll: [number, number] = [wgs.lng, wgs.lat];
        if (m === "point") {
          const n = featuresRef.current.length + 1;
          addFeature({ type: "Feature", properties: { name: featureName("point", n, langRef.current) }, geometry: { type: "Point", coordinates: ll } });
        } else if (m === "line" || m === "polygon") {
          setDraft((prev) => (prev ? [...prev, ll] : [ll]));
        } else if (m === "select") {
          const hits = map.queryRenderedFeatures(e.point, {
            layers: ["editor-circle", "editor-line", "editor-fill", "editor-sel-line", "editor-sel-fill"],
          });
          if (hits.length) {
            const id = hits[0].properties?.__id as string | undefined;
            setSelectedId(id ?? null);
          } else {
            setSelectedId(null);
          }
        }
      });

      map.on("mousemove", (e: MapMouseEvent) => {
        const m = modeRef.current;
        if ((m === "line" || m === "polygon") && draftRef.current) {
          setCursor([e.lngLat.lng, e.lngLat.lat]);
        }
      });
      map.on("mouseout", () => setCursor(null));
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [addFeature]);

  // 切换底图：仅换瓦片 + 重算已存要素贴合底图（state 仍为 WGS84）
  useEffect(() => {
    // 先消费首次标记，避免挂载时地图未建好导致首次点击被吞
    if (firstStyleRef.current) {
      firstStyleRef.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    swapBasemap(map, baseMap);
    const toCoord = BASEMAPS[baseMap].coord;
    const data = map.getSource("editor-data") as GeoJSONSource | undefined;
    data?.setData(transformGeoJSON({ type: "FeatureCollection", features: featuresRef.current }, toCoord));
    const sel = map.getSource("editor-selected") as GeoJSONSource | undefined;
    sel?.setData(
      transformGeoJSON(
        {
          type: "FeatureCollection",
          features: selectedRef.current
            ? featuresRef.current.filter((f) => (f.properties?.__id as string) === selectedRef.current)
            : [],
        },
        toCoord
      )
    );
  }, [baseMap]);

  // 要素 / 选中 更新（按当前底图坐标系重算显示）
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const toCoord = BASEMAPS[baseMapRef.current].coord;
    const data = map.getSource("editor-data") as GeoJSONSource | undefined;
    data?.setData(transformGeoJSON({ type: "FeatureCollection", features }, toCoord));
    const sel = map.getSource("editor-selected") as GeoJSONSource | undefined;
    sel?.setData(
      transformGeoJSON(
        {
          type: "FeatureCollection",
          features: selectedId ? features.filter((f) => (f.properties?.__id as string) === selectedId) : [],
        },
        toCoord
      )
    );
  }, [features, selectedId]);

  // 草图更新
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const pts = draft ? (cursor ? [...draft, cursor] : draft) : [];
    const draftGeom: FeatureCollection =
      pts.length > 0 && mode !== "select"
        ? {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                properties: {},
                geometry:
                  mode === "line"
                    ? { type: "LineString", coordinates: pts }
                    : { type: "Polygon", coordinates: [pts] },
              },
            ],
          }
        : { type: "FeatureCollection", features: [] };
    const dsrc = map.getSource("editor-draft") as GeoJSONSource | undefined;
    dsrc?.setData(draftGeom);
    const vpts = draft ? [...draft] : [];
    if (cursor) vpts.push(cursor);
    const psrc = map.getSource("editor-draft-pts") as GeoJSONSource | undefined;
    psrc?.setData({
      type: "FeatureCollection",
      features: vpts.map((c) => ({ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: c } })),
    });
  }, [draft, cursor, mode]);

  const selected = features.find((f) => (f.properties?.__id as string) === selectedId) ?? null;
  const propEntries = selected
    ? (Object.entries(selected.properties ?? {}) as [string, unknown][]).filter(([k]) => k !== "__id")
    : [];

  const setProp = (key: string, value: string) => {
    if (!selected) return;
    updateSelectedProps({ ...(selected.properties as Record<string, unknown>), [key]: value });
  };
  const removeProp = (key: string) => {
    if (!selected) return;
    const props = { ...(selected.properties as Record<string, unknown>) };
    delete props[key];
    updateSelectedProps(props);
  };
  const addProp = () => {
    if (!selected) return;
    const props = { ...(selected.properties as Record<string, unknown>) };
    let k = t.defaultFieldKey;
    let i = 1;
    while (k in props) k = `${t.defaultFieldKey}${i++}`;
    props[k] = "";
    updateSelectedProps(props);
  };

  const stats = geometryStats(cleanFC());

  return (
    <div className="space-y-4">
      {/* 工具栏 */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex overflow-hidden rounded-md border border-slate-300">
          {(["select", "point", "line", "polygon"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setDraft(null);
                setCursor(null);
              }}
              className={`px-3 py-1.5 text-sm font-medium transition ${
                mode === m ? "bg-brand-600 text-white" : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {m === "select" ? t.select : m === "point" ? t.drawPoint : m === "line" ? t.drawLine : t.drawPolygon}
            </button>
          ))}
        </div>

        {(mode === "line" || mode === "polygon") && (
          <>
            <button onClick={finishDraft} className={PRIMARY}>{t.finishDrawing}</button>
            <button onClick={undoDraft} className={GHOST}>{t.undoVertex}</button>
            <button onClick={cancelDraft} className={GHOST}>{t.cancel}</button>
            <span className="text-xs text-slate-500">
              {t.draftHint(mode === "line" ? "line" : "polygon", draft?.length ?? 0)}
            </span>
          </>
        )}

        <div className="ml-auto flex items-center gap-2">
          <button onClick={deleteSelected} disabled={!selected} className={GHOST}>{t.deleteSelected}</button>
          <button onClick={clearAll} disabled={features.length === 0} className={GHOST}>{t.clearAll}</button>
        </div>
      </div>

      {/* 地图 + 侧栏 */}
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="card relative p-2">
          <div
            ref={containerRef}
            className="h-[420px] w-full overflow-hidden rounded-lg"
          />
          <BasemapSwitcher value={baseMap} onChange={setBaseMap} />
          {mode === "point" && (
            <p className="px-2 pt-2 text-xs text-slate-500">{t.clickToPlace}</p>
          )}
        </div>

        {/* 侧栏 */}
        <div className="space-y-4">
          {/* 选中属性编辑 */}
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-slate-900">{t.featureProperties}</h3>
            {selected ? (
              <div className="mt-3 space-y-3">
                <label className="block text-xs text-slate-500">{t.nameLabel}</label>
                <input
                  value={(selected.properties?.name as string) ?? ""}
                  onChange={(e) => setProp("name", e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                  placeholder={t.featureNamePlaceholder}
                />
                <div className="space-y-2">
                  {propEntries
                    .filter(([k]) => k !== "name")
                    .map(([k, v]) => (
                      <div key={k} className="flex items-center gap-1">
                        <input
                          value={k}
                          readOnly
                          className="w-24 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-500"
                        />
                        <input
                          value={String(v ?? "")}
                          onChange={(e) => setProp(k, e.target.value)}
                          className="flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm"
                        />
                        <button
                          onClick={() => removeProp(k)}
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                          title={t.deleteField}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                </div>
                <button onClick={addProp} className={GHOST}>{t.addField}</button>
                <p className="text-xs text-slate-400">{t.geometryType(selected.geometry?.type ?? "")}</p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-500">{t.selectModeHint}</p>
            )}
          </div>

          {/* 导入 */}
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-slate-900">{t.importGeoJson}</h3>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={t.importPlaceholder}
              className="mt-2 h-24 w-full resize-y rounded-md border border-slate-300 p-2 font-mono text-xs"
            />
            <div className="mt-2 flex items-center gap-2">
              <button onClick={doImport} className={PRIMARY}>{t.parseAndLoad}</button>
              <label
                onDragOver={(e) => { e.preventDefault(); setFileHover(true); }}
                onDragLeave={() => setFileHover(false)}
                onDrop={(e) => { e.preventDefault(); setFileHover(false); onFile({ target: { files: e.dataTransfer.files } } as never); }}
                className={`cursor-pointer rounded-md border border-dashed px-3 py-1.5 text-xs ${fileHover ? "border-brand-500 bg-brand-50" : "border-slate-300"}`}
              >
                {t.uploadFile}
                <input type="file" accept=".geojson,.json,application/geo+json" onChange={onFile} className="hidden" />
              </label>
            </div>
          </div>

          {/* 导出 + 统计 */}
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-slate-900">{t.exportAndStats}</h3>
            <div className="mt-2 flex items-center gap-2">
              <button onClick={doExport} className={PRIMARY}>{t.downloadGeoJson}</button>
              <button onClick={doCopy} className={GHOST}>{copied ? t.copied : t.copy}</button>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              {t.totalFeatures(features.length)}
              {Object.keys(stats).length > 0 && (
                <span className="ml-1">
                  （{Object.entries(stats).map(([k, v]) => `${k}:${v}`).join(t.statsSeparator)}）
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
