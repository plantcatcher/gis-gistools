"use client";

// 正向地理编码：地址 → 经纬度。调用 OpenStreetMap Nominatim 公共 API（免费、无需 key）。
// 支持多行输入（每行一个地址，受公共接口限流影响逐条查询，约 1 条/秒）。
import { useMemo, useRef, useState } from "react";
import { MapPicker } from "@/components/MapPicker";
import { useLang, useT } from "@/components/LangProvider";
import type { BasemapId } from "@/lib/basemap";
import { convertAll } from "@/lib/coord/transform";
import { downloadText } from "@/lib/geo";

const copy = {
  zh: {
    intro:
      "输入地址查询经纬度，支持一行一个地址的批量查询（公共接口限流约 1 条/秒）。使用 OpenStreetMap Nominatim，无需密钥，请求直接从你的浏览器发出。",
    inputLabel: "地址（每行一个）",
    placeholder: "例如：\n北京市东城区天安门广场\n上海市外滩\nNew York City Hall",
    loadSample: "载入示例",
    clear: "清空",
    query: "开始查询",
    querying: (done: number, total: number) => `查询中 ${done}/${total}…`,
    stop: "停止",
    resultsTitle: (n: number) => `查询结果（${n} 条）`,
    copyLabel: "复制",
    copied: "已复制",
    downloadCsv: "下载 CSV",
    downloadGeojson: "下载 GeoJSON",
    colAddress: "输入地址",
    colLng: "经度",
    colLat: "纬度",
    colResult: "匹配结果",
    colConfidence: "匹配类型",
    errEmpty: "请输入至少一个地址",
    errNotFound: "未找到",
    errNetwork: "网络错误",
    noteText:
      "说明：Nominatim 公共接口限流约每秒 1 次，批量查询会逐条进行，可随时停止。中国大陆区域的门牌级覆盖依赖 OSM 社区数据完整度，建议城市级以上地址使用；批量生产需求推荐高德/百度开放平台 API。返回坐标为 WGS84，结果表同时给出 GCJ02 / BD09 换算。",
    sysLabels: { gcj02: "GCJ02", bd09: "BD09" } as Record<string, string>,
    importance: (v: number) => `重要度 ${v.toFixed(2)}`,
  },
  en: {
    intro:
      "Look up coordinates for addresses, one per line for batch queries (the public API is limited to about 1 request/second). Powered by OpenStreetMap Nominatim — no API key needed, requests go directly from your browser.",
    inputLabel: "Addresses (one per line)",
    placeholder: "e.g.:\nTiananmen Square, Beijing\nThe Bund, Shanghai\nNew York City Hall",
    loadSample: "Load sample",
    clear: "Clear",
    query: "Look up",
    querying: (done: number, total: number) => `Looking up ${done}/${total}…`,
    stop: "Stop",
    resultsTitle: (n: number) => `Results (${n})`,
    copyLabel: "Copy",
    copied: "Copied",
    downloadCsv: "Download CSV",
    downloadGeojson: "Download GeoJSON",
    colAddress: "Input address",
    colLng: "Longitude",
    colLat: "Latitude",
    colResult: "Match",
    colConfidence: "Type",
    errEmpty: "Enter at least one address",
    errNotFound: "Not found",
    errNetwork: "Network error",
    noteText:
      "Note: the public Nominatim API is limited to about 1 request/second, so batch lookups run line by line and can be stopped anytime. Coverage granularity varies by region. Returned coordinates are WGS84; the table also shows GCJ02 / BD09 conversions.",
    sysLabels: { gcj02: "GCJ02", bd09: "BD09" } as Record<string, string>,
    importance: (v: number) => `importance ${v.toFixed(2)}`,
  },
};

type RowResult = {
  input: string;
  status: "pending" | "ok" | "notfound" | "error";
  lng?: number;
  lat?: number;
  display?: string;
  type?: string;
  importance?: number;
};

const SAMPLE = {
  zh: `北京市东城区天安门广场
上海市外滩
杭州市西湖
广州塔`,
  en: `Tiananmen Square, Beijing
The Bund, Shanghai
West Lake, Hangzhou
New York City Hall`,
};

export function Geocode() {
  const t = useT(copy);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<RowResult[]>([]);
  const [running, setRunning] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const stopRef = useRef(false);
  const [picked, setPicked] = useState<{ lng: number; lat: number } | null>(null);
  const [baseMap, setBaseMap] = useState<BasemapId>("osm");
  const lang = useLang();

  const runQuery = async () => {
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) {
      setError(t.errEmpty);
      return;
    }
    setError("");
    setRows([]);
    stopRef.current = false;
    setRunning(true);
    setDoneCount(0);
    setTotal(lines.length);

    const results: RowResult[] = [];
    for (const line of lines) {
      if (stopRef.current) break;
      try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(line)}&format=jsonv2&limit=1&accept-language=zh-CN,zh,en`;
        const res = await fetch(url, { headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (Array.isArray(data) && data.length) {
          const hit = data[0];
          results.push({
            input: line,
            status: "ok",
            lng: parseFloat(hit.lon),
            lat: parseFloat(hit.lat),
            display: hit.display_name,
            type: hit.type,
            importance: hit.importance,
          });
        } else {
          results.push({ input: line, status: "notfound" });
        }
      } catch {
        results.push({ input: line, status: "error" });
      }
      setRows([...results]);
      setDoneCount(results.length);
      // 遵守公共接口限流：每条间隔 1.1s
      if (!stopRef.current && results.length < lines.length) {
        await new Promise((r) => setTimeout(r, 1100));
      }
    }
    setRunning(false);
  };

  // 第一个成功结果用于地图标记
  const firstOk = useMemo(() => rows.find((r) => r.status === "ok"), [rows]);
  const mapPos = firstOk && firstOk.lng !== undefined && firstOk.lat !== undefined
    ? { lng: firstOk.lng, lat: firstOk.lat }
    : picked;

  const exportRows = rows.filter((r) => r.status === "ok");

  const downloadCsv = () => {
    const header = "address,lng_wgs84,lat_wgs84,lng_gcj02,lat_gcj02,lng_bd09,lat_bd09,match";
    const lines = exportRows.map((r) => {
      const all = convertAll({ lng: r.lng!, lat: r.lat! }, "WGS84");
      const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
      return [
        esc(r.input),
        r.lng!.toFixed(6),
        r.lat!.toFixed(6),
        all.GCJ02.lng.toFixed(6),
        all.GCJ02.lat.toFixed(6),
        all.BD09.lng.toFixed(6),
        all.BD09.lat.toFixed(6),
        esc(r.display ?? ""),
      ].join(",");
    });
    downloadText([header, ...lines].join("\n"), "geocoded.csv", "text/csv;charset=utf-8");
  };

  const downloadGeojson = () => {
    const fc = {
      type: "FeatureCollection",
      features: exportRows.map((r) => ({
        type: "Feature",
        properties: { address: r.input, match: r.display, type: r.type },
        geometry: { type: "Point", coordinates: [r.lng, r.lat] },
      })),
    };
    downloadText(JSON.stringify(fc, null, 2), "geocoded.geojson", "application/geo+json");
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">{t.intro}</p>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-slate-700">{t.inputLabel}</label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setText(lang === "zh" ? SAMPLE.zh : SAMPLE.en)}
              className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
            >
              {t.loadSample}
            </button>
            <button
              type="button"
              onClick={() => {
                setText("");
                setRows([]);
                setError("");
              }}
              className="text-xs font-medium text-slate-500 transition hover:text-slate-700"
            >
              {t.clear}
            </button>
          </div>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.placeholder}
          spellCheck={false}
          className="input-field h-32 font-mono text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {running ? (
          <>
            <span className="text-sm text-brand-600">{t.querying(doneCount, total)}</span>
            <button
              type="button"
              onClick={() => {
                stopRef.current = true;
              }}
              className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              {t.stop}
            </button>
          </>
        ) : (
          <button type="button" onClick={runQuery} className="btn-primary">
            {t.query}
          </button>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      {rows.length > 0 && (
        <div className="space-y-4 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-700">{t.resultsTitle(rows.length)}</p>
            {exportRows.length > 0 && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={downloadCsv}
                  className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  {t.downloadCsv}
                </button>
                <button
                  type="button"
                  onClick={downloadGeojson}
                  className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  {t.downloadGeojson}
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-slate-500">#</th>
                  <th className="px-3 py-2 text-left font-medium text-slate-500">{t.colAddress}</th>
                  <th className="px-3 py-2 text-left font-medium text-slate-500">{t.colLng}</th>
                  <th className="px-3 py-2 text-left font-medium text-slate-500">{t.colLat}</th>
                  <th className="px-3 py-2 text-left font-medium text-slate-500">{t.colResult}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {rows.map((r, i) => (
                  <tr key={i} className={r.status === "ok" ? "hover:bg-slate-50" : "bg-red-50"}>
                    <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                    <td className="px-3 py-2 text-slate-700 whitespace-nowrap">{r.input}</td>
                    {r.status === "ok" ? (
                      <>
                        <td className="px-3 py-2 font-mono text-slate-700 whitespace-nowrap">{r.lng!.toFixed(6)}</td>
                        <td className="px-3 py-2 font-mono text-slate-700 whitespace-nowrap">{r.lat!.toFixed(6)}</td>
                        <td className="max-w-md px-3 py-2 text-xs text-slate-500">
                          <span className="line-clamp-2">{r.display}</span>
                        </td>
                      </>
                    ) : (
                      <td colSpan={3} className="px-3 py-2 text-xs text-red-600">
                        {r.status === "notfound" ? t.errNotFound : t.errNetwork}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {mapPos && (
            <MapPicker
              position={mapPos}
              baseMap={baseMap}
              onPick={(lng, lat) => setPicked({ lng, lat })}
              onBaseMapChange={setBaseMap}
            />
          )}
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs leading-relaxed text-slate-500">{t.noteText}</p>
      </div>
    </div>
  );
}
