"use client";

import { useEffect, useMemo, useState } from "react";
import {
  convertAll,
  toDMS,
  formatDMS,
  formatDecimal,
  fromDMS,
  type CoordSystem,
  type LngLat,
} from "@/lib/coord";
import { readHashState } from "@/lib/share";
import { ShareButton } from "@/components/ShareButton";
import { useT } from "@/components/LangProvider";

const copy = {
  zh: {
    descWgs: "GPS · 国际标准",
    descGcj: "国测局 · 高德 · 腾讯",
    descBd: "百度地图",
    inputSystem: "输入坐标系",
    inputCoord: "输入坐标",
    decimal: "十进制",
    dms: "度分秒",
    lng: "经度 (lng)",
    lat: "纬度 (lat)",
    lngPlaceholder: "如 116.404",
    latPlaceholder: "如 39.915",
    lngShort: "经度",
    latShort: "纬度",
    deg: "度",
    min: "分",
    sec: "秒",
    east: "东经 E",
    west: "西经 W",
    north: "北纬 N",
    south: "南纬 S",
    errNumber: "请输入有效的数字",
    errLngRange: "经度范围需在 -180 ~ 180 之间",
    errLatRange: "纬度范围需在 -90 ~ 90 之间",
    errDms: "请输入有效的度分秒",
    liveHint: "实时转换，结果见下方",
    clear: "清空",
    waiting: "等待输入",
    inputBadge: "输入",
    copyLabel: "复制",
    copied: "已复制",
    decimalShort: "十进制",
    dmsShort: "度分秒",
  },
  en: {
    descWgs: "GPS · international standard",
    descGcj: "Chinese survey bureau · AMap · Tencent",
    descBd: "Baidu Maps",
    inputSystem: "Input coordinate system",
    inputCoord: "Input coordinates",
    decimal: "Decimal degrees",
    dms: "DMS",
    lng: "Longitude (lng)",
    lat: "Latitude (lat)",
    lngPlaceholder: "e.g. 116.404",
    latPlaceholder: "e.g. 39.915",
    lngShort: "Longitude",
    latShort: "Latitude",
    deg: "Deg",
    min: "Min",
    sec: "Sec",
    east: "East E",
    west: "West W",
    north: "North N",
    south: "South S",
    errNumber: "Please enter a valid number",
    errLngRange: "Longitude must be between -180 and 180",
    errLatRange: "Latitude must be between -90 and 90",
    errDms: "Please enter a valid DMS value",
    liveHint: "Converted live — results below",
    clear: "Clear",
    waiting: "Waiting for input",
    inputBadge: "Input",
    copyLabel: "Copy",
    copied: "Copied",
    decimalShort: "Decimal",
    dmsShort: "DMS",
  },
};

function CopyButton({ text, label }: { text: string; label: string }) {
  const t = useT(copy);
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
      {copied ? t.copied : label}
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
  const t = useT(copy);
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
                {t.inputBadge}
              </span>
            )}
          </p>
          <p className="text-xs text-slate-400">{sys.desc}</p>
        </div>
        <CopyButton text={copyText} label={t.copyLabel} />
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">{t.decimalShort}</dt>
          <dd className="text-right font-mono text-slate-700">
            {formatDecimal(value.lng)}, {formatDecimal(value.lat)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">{t.dmsShort}</dt>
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
  const t = useT(copy);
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

  // 分享链接还原：#s={"f":"WGS84","v":[lng,lat]}
  useEffect(() => {
    const shared = readHashState<{ f?: CoordSystem; v?: [number, number] }>();
    if (shared?.v && shared.v.every(Number.isFinite)) {
      const [lo, la] = shared.v;
      setLng(String(lo));
      setLat(String(la));
      const dmsLng = toDMS(lo, false);
      const dmsLat = toDMS(la, true);
      setLngD(String(dmsLng.d));
      setLngM(String(dmsLng.m));
      setLngS(String(dmsLng.s));
      setLngHemi(dmsLng.hemi === "W" ? "W" : "E");
      setLatD(String(dmsLat.d));
      setLatM(String(dmsLat.m));
      setLatS(String(dmsLat.s));
      setLatHemi(dmsLat.hemi === "S" ? "S" : "N");
      if (shared.f === "WGS84" || shared.f === "GCJ02" || shared.f === "BD09") {
        setFrom(shared.f);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const systems: { key: CoordSystem; label: string; desc: string }[] = [
    { key: "WGS84", label: "WGS84", desc: t.descWgs },
    { key: "GCJ02", label: "GCJ02", desc: t.descGcj },
    { key: "BD09", label: "BD09", desc: t.descBd },
  ];

  const { parsed, error } = useMemo<{
    parsed: LngLat | null;
    error: string;
  }>(() => {
    if (mode === "decimal") {
      const lo = parseFloat(lng);
      const la = parseFloat(lat);
      if (Number.isNaN(lo) || Number.isNaN(la))
        return { parsed: null, error: t.errNumber };
      if (lo < -180 || lo > 180)
        return { parsed: null, error: t.errLngRange };
      if (la < -90 || la > 90)
        return { parsed: null, error: t.errLatRange };
      return { parsed: { lng: lo, lat: la }, error: "" };
    }
    const d1 = parseFloat(lngD);
    const m1 = parseFloat(lngM);
    const s1 = parseFloat(lngS);
    const d2 = parseFloat(latD);
    const m2 = parseFloat(latM);
    const s2 = parseFloat(latS);
    if ([d1, m1, s1, d2, m2, s2].some(Number.isNaN))
      return { parsed: null, error: t.errDms };
    const lo = fromDMS(d1, m1, s1, lngHemi === "W");
    const la = fromDMS(d2, m2, s2, latHemi === "S");
    return { parsed: { lng: lo, lat: la }, error: "" };
  }, [
    mode, lng, lat,
    lngD, lngM, lngS, lngHemi,
    latD, latM, latS, latHemi,
    t,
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
        <p className="mb-2 text-sm font-medium text-slate-700">{t.inputSystem}</p>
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
        <p className="text-sm font-medium text-slate-700">{t.inputCoord}</p>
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
              {m === "decimal" ? t.decimal : t.dms}
            </button>
          ))}
        </div>
      </div>

      {/* 输入区 */}
      {mode === "decimal" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-slate-500">{t.lng}</span>
            <input
              type="number"
              step="any"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder={t.lngPlaceholder}
              className="input-field"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-slate-500">{t.lat}</span>
            <input
              type="number"
              step="any"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder={t.latPlaceholder}
              className="input-field"
            />
          </label>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-[auto_1fr_1fr_1fr_auto] items-end gap-2">
            <span className="pb-2 text-xs text-slate-500">{t.lngShort}</span>
            <label>
              <span className="mb-1 block text-xs text-slate-400">{t.deg}</span>
              <input type="number" step="any" value={lngD} onChange={(e) => setLngD(e.target.value)} className="input-field" />
            </label>
            <label>
              <span className="mb-1 block text-xs text-slate-400">{t.min}</span>
              <input type="number" step="any" value={lngM} onChange={(e) => setLngM(e.target.value)} className="input-field" />
            </label>
            <label>
              <span className="mb-1 block text-xs text-slate-400">{t.sec}</span>
              <input type="number" step="any" value={lngS} onChange={(e) => setLngS(e.target.value)} className="input-field" />
            </label>
            <select
              value={lngHemi}
              onChange={(e) => setLngHemi(e.target.value as "E" | "W")}
              className="input-field w-20"
            >
              <option value="E">{t.east}</option>
              <option value="W">{t.west}</option>
            </select>
          </div>
          <div className="grid grid-cols-[auto_1fr_1fr_1fr_auto] items-end gap-2">
            <span className="pb-2 text-xs text-slate-500">{t.latShort}</span>
            <label>
              <span className="mb-1 block text-xs text-slate-400">{t.deg}</span>
              <input type="number" step="any" value={latD} onChange={(e) => setLatD(e.target.value)} className="input-field" />
            </label>
            <label>
              <span className="mb-1 block text-xs text-slate-400">{t.min}</span>
              <input type="number" step="any" value={latM} onChange={(e) => setLatM(e.target.value)} className="input-field" />
            </label>
            <label>
              <span className="mb-1 block text-xs text-slate-400">{t.sec}</span>
              <input type="number" step="any" value={latS} onChange={(e) => setLatS(e.target.value)} className="input-field" />
            </label>
            <select
              value={latHemi}
              onChange={(e) => setLatHemi(e.target.value as "N" | "S")}
              className="input-field w-20"
            >
              <option value="N">{t.north}</option>
              <option value="S">{t.south}</option>
            </select>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : (
          <p className="text-sm text-slate-400">{t.liveHint}</p>
        )}
        <div className="flex items-center gap-3">
          <ShareButton
            getState={() =>
              parsed
                ? { f: from, v: [Number(parsed.lng.toFixed(7)), Number(parsed.lat.toFixed(7))] }
                : {}
            }
          />
          <button type="button" onClick={clearAll} className="text-sm text-slate-500 transition hover:text-slate-700">
            {t.clear}
          </button>
        </div>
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
              <p className="mt-3 text-xs text-slate-300">{t.waiting}</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
