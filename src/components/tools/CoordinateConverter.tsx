"use client";

import { useMemo, useState } from "react";
import {
  convertAll,
  toDMS,
  formatDMS,
  formatDecimal,
  fromDMS,
  type CoordSystem,
  type LngLat,
} from "@/lib/coord";

const systems: { key: CoordSystem; label: string; desc: string }[] = [
  { key: "WGS84", label: "WGS84", desc: "GPS · 国际标准" },
  { key: "GCJ02", label: "GCJ02", desc: "国测局 · 高德 · 腾讯" },
  { key: "BD09", label: "BD09", desc: "百度地图" },
];

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* 忽略 */
        }
      }}
      className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
    >
      {copied ? "已复制" : label}
    </button>
  );
}

function ResultCard({
  sys,
  value,
  isSource,
}: {
  sys: { key: CoordSystem; label: string; desc: string };
  value: LngLat;
  isSource: boolean;
}) {
  const lngDms = formatDMS(toDMS(value.lng, false));
  const latDms = formatDMS(toDMS(value.lat, true));
  const copyText = `${value.lng.toFixed(6)},${value.lat.toFixed(6)}`;
  return (
    <div
      className={`rounded-xl border bg-white p-4 transition ${
        isSource ? "border-brand-400 ring-1 ring-brand-200" : "border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold text-slate-900">
            {sys.label}
            {isSource && (
              <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                输入
              </span>
            )}
          </p>
          <p className="text-xs text-slate-400">{sys.desc}</p>
        </div>
        <CopyButton text={copyText} label="复制" />
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">十进制</dt>
          <dd className="text-right font-mono text-slate-700">
            {formatDecimal(value.lng)}, {formatDecimal(value.lat)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">度分秒</dt>
          <dd className="text-right font-mono text-slate-700">
            {lngDms}
            <br />
            {latDms}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function CoordinateConverter() {
  const [from, setFrom] = useState<CoordSystem>("WGS84");
  const [mode, setMode] = useState<"decimal" | "dms">("decimal");

  const [lng, setLng] = useState("116.404");
  const [lat, setLat] = useState("39.915");

  const [lngD, setLngD] = useState("116");
  const [lngM, setLngM] = useState("24");
  const [lngS, setLngS] = useState("14.4");
  const [lngHemi, setLngHemi] = useState<"E" | "W">("E");
  const [latD, setLatD] = useState("39");
  const [latM, setLatM] = useState("54");
  const [latS, setLatS] = useState("54");
  const [latHemi, setLatHemi] = useState<"N" | "S">("N");

  const { parsed, error } = useMemo<{
    parsed: LngLat | null;
    error: string;
  }>(() => {
    if (mode === "decimal") {
      const lo = parseFloat(lng);
      const la = parseFloat(lat);
      if (Number.isNaN(lo) || Number.isNaN(la))
        return { parsed: null, error: "请输入有效的数字" };
      if (lo < -180 || lo > 180)
        return { parsed: null, error: "经度范围需在 -180 ~ 180 之间" };
      if (la < -90 || la > 90)
        return { parsed: null, error: "纬度范围需在 -90 ~ 90 之间" };
      return { parsed: { lng: lo, lat: la }, error: "" };
    }
    const d1 = parseFloat(lngD);
    const m1 = parseFloat(lngM);
    const s1 = parseFloat(lngS);
    const d2 = parseFloat(latD);
    const m2 = parseFloat(latM);
    const s2 = parseFloat(latS);
    if ([d1, m1, s1, d2, m2, s2].some(Number.isNaN))
      return { parsed: null, error: "请输入有效的度分秒" };
    const lo = fromDMS(d1, m1, s1, lngHemi === "W");
    const la = fromDMS(d2, m2, s2, latHemi === "S");
    return { parsed: { lng: lo, lat: la }, error: "" };
  }, [
    mode, lng, lat,
    lngD, lngM, lngS, lngHemi,
    latD, latM, latS, latHemi,
  ]);

  const result = useMemo(() => {
    if (!parsed) return null;
    return convertAll(parsed, from);
  }, [parsed, from]);

  const clearAll = () => {
    setLng("");
    setLat("");
    setLngD("");
    setLngM("");
    setLngS("");
    setLatD("");
    setLatM("");
    setLatS("");
  };

  return (
    <div className="space-y-6">
      {/* 源坐标系选择 */}
      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">输入坐标系</p>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          {systems.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setFrom(s.key)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                from === s.key
                  ? "bg-white text-brand-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* 输入格式切换 */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-700">输入坐标</p>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          {(["decimal", "dms"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                mode === m
                  ? "bg-white text-brand-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {m === "decimal" ? "十进制" : "度分秒"}
            </button>
          ))}
        </div>
      </div>

      {/* 输入区 */}
      {mode === "decimal" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-slate-500">经度 (lng)</span>
            <input
              type="number"
              step="any"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder="如 116.404"
              className="input-field"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-slate-500">纬度 (lat)</span>
            <input
              type="number"
              step="any"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="如 39.915"
              className="input-field"
            />
          </label>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-[auto_1fr_1fr_1fr_auto] items-end gap-2">
            <span className="pb-2 text-xs text-slate-500">经度</span>
            <label>
              <span className="mb-1 block text-xs text-slate-400">度</span>
              <input type="number" step="any" value={lngD} onChange={(e) => setLngD(e.target.value)} className="input-field" />
            </label>
            <label>
              <span className="mb-1 block text-xs text-slate-400">分</span>
              <input type="number" step="any" value={lngM} onChange={(e) => setLngM(e.target.value)} className="input-field" />
            </label>
            <label>
              <span className="mb-1 block text-xs text-slate-400">秒</span>
              <input type="number" step="any" value={lngS} onChange={(e) => setLngS(e.target.value)} className="input-field" />
            </label>
            <select
              value={lngHemi}
              onChange={(e) => setLngHemi(e.target.value as "E" | "W")}
              className="input-field w-20"
            >
              <option value="E">东经 E</option>
              <option value="W">西经 W</option>
            </select>
          </div>
          <div className="grid grid-cols-[auto_1fr_1fr_1fr_auto] items-end gap-2">
            <span className="pb-2 text-xs text-slate-500">纬度</span>
            <label>
              <span className="mb-1 block text-xs text-slate-400">度</span>
              <input type="number" step="any" value={latD} onChange={(e) => setLatD(e.target.value)} className="input-field" />
            </label>
            <label>
              <span className="mb-1 block text-xs text-slate-400">分</span>
              <input type="number" step="any" value={latM} onChange={(e) => setLatM(e.target.value)} className="input-field" />
            </label>
            <label>
              <span className="mb-1 block text-xs text-slate-400">秒</span>
              <input type="number" step="any" value={latS} onChange={(e) => setLatS(e.target.value)} className="input-field" />
            </label>
            <select
              value={latHemi}
              onChange={(e) => setLatHemi(e.target.value as "N" | "S")}
              className="input-field w-20"
            >
              <option value="N">北纬 N</option>
              <option value="S">南纬 S</option>
            </select>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : (
          <p className="text-sm text-slate-400">实时转换，结果见下方</p>
        )}
        <button type="button" onClick={clearAll} className="text-sm text-slate-500 transition hover:text-slate-700">
          清空
        </button>
      </div>

      {/* 结果区 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {systems.map((s) =>
          result ? (
            <ResultCard
              key={s.key}
              sys={s}
              value={result[s.key]}
              isSource={s.key === from}
            />
          ) : (
            <div key={s.key} className="rounded-xl border border-dashed border-slate-200 p-4">
              <p className="font-semibold text-slate-400">{s.label}</p>
              <p className="mt-3 text-xs text-slate-300">等待输入</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
