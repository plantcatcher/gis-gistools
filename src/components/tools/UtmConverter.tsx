"use client";

import { useMemo, useState } from "react";
import { wgs84ToUtm, utmToWgs84, utmZoneFromLng, formatUtm, type UTMCoord } from "@/lib/geo";

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch { /* */ }
      }}
      className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
    >
      {copied ? "已复制" : "复制"}
    </button>
  );
}

export function UtmConverter() {
  const [mode, setMode] = useState<"toUtm" | "toWgs">("toUtm");

  // WGS84 → UTM 输入
  const [lng, setLng] = useState("116.404");
  const [lat, setLat] = useState("39.915");

  // UTM → WGS84 输入
  const [zone, setZone] = useState("50");
  const [hemi, setHemi] = useState<"N" | "S">("N");
  const [easting, setEasting] = useState("449062");
  const [northing, setNorthing] = useState("4418493");

  const toUtmResult = useMemo(() => {
    const lo = parseFloat(lng);
    const la = parseFloat(lat);
    if (Number.isNaN(lo) || Number.isNaN(la)) return { error: "请输入有效数字", data: null };
    if (lo < -180 || lo > 180) return { error: "经度范围 -180 ~ 180", data: null };
    if (la < -80 || la > 84) return { error: "UTM 纬度范围 -80 ~ 84", data: null };
    try {
      return { error: "", data: wgs84ToUtm(lo, la) };
    } catch {
      return { error: "转换失败", data: null };
    }
  }, [lng, lat]);

  const toWgsResult = useMemo(() => {
    const z = parseInt(zone, 10);
    const e = parseFloat(easting);
    const n = parseFloat(northing);
    if (Number.isNaN(z) || z < 1 || z > 60) return { error: "带号需为 1~60 的整数", data: null };
    if (Number.isNaN(e) || Number.isNaN(n)) return { error: "请输入有效数字", data: null };
    try {
      return { error: "", data: utmToWgs84(z, hemi, e, n) };
    } catch {
      return { error: "转换失败", data: null };
    }
  }, [zone, hemi, easting, northing]);

  return (
    <div className="space-y-5">
      {/* 模式切换 */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
        {([["toUtm", "经纬度 → UTM"], ["toWgs", "UTM → 经纬度"]] as const).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              mode === m ? "bg-white text-brand-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "toUtm" ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">经度 (lng)</span>
              <input type="number" step="any" value={lng} onChange={(e) => setLng(e.target.value)} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">纬度 (lat)</span>
              <input type="number" step="any" value={lat} onChange={(e) => setLat(e.target.value)} className="input-field" />
            </label>
          </div>
          {toUtmResult.error ? (
            <p className="text-sm text-red-600">{toUtmResult.error}</p>
          ) : toUtmResult.data ? (
            <div className="rounded-xl border border-brand-300 bg-brand-50 p-5 ring-1 ring-brand-200">
              <div className="flex items-center justify-between">
                <p className="text-xs text-brand-600">UTM 坐标</p>
                <CopyBtn text={formatUtm(toUtmResult.data)} />
              </div>
              <p className="mt-1 text-2xl font-bold text-brand-700" style={{ fontVariantNumeric: "tabular-nums" }}>
                {formatUtm(toUtmResult.data)}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <dt className="text-slate-400">带号</dt>
                <dd className="text-right font-mono text-slate-700">{toUtmResult.data.zone} ({toUtmResult.data.hemisphere === "N" ? "北半球" : "南半球"})</dd>
                <dt className="text-slate-400">东移 (Easting)</dt>
                <dd className="text-right font-mono text-slate-700">{toUtmResult.data.easting.toFixed(2)} m</dd>
                <dt className="text-slate-400">北移 (Northing)</dt>
                <dd className="text-right font-mono text-slate-700">{toUtmResult.data.northing.toFixed(2)} m</dd>
                <dt className="text-slate-400">中央经线</dt>
                <dd className="text-right font-mono text-slate-700">{toUtmResult.data.centralMeridian}°E</dd>
              </dl>
            </div>
          ) : null}
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">带号 (1-60)</span>
              <input type="number" value={zone} onChange={(e) => setZone(e.target.value)} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">半球</span>
              <select
                value={hemi}
                onChange={(e) => setHemi(e.target.value as "N" | "S")}
                className="input-field"
              >
                <option value="N">北半球 N</option>
                <option value="S">南半球 S</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">东移 (Easting)</span>
              <input type="number" step="any" value={easting} onChange={(e) => setEasting(e.target.value)} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">北移 (Northing)</span>
              <input type="number" step="any" value={northing} onChange={(e) => setNorthing(e.target.value)} className="input-field" />
            </label>
          </div>
          {toWgsResult.error ? (
            <p className="text-sm text-red-600">{toWgsResult.error}</p>
          ) : toWgsResult.data ? (
            <div className="rounded-xl border border-brand-300 bg-brand-50 p-5 ring-1 ring-brand-200">
              <div className="flex items-center justify-between">
                <p className="text-xs text-brand-600">WGS84 经纬度</p>
                <CopyBtn text={`${toWgsResult.data.lng.toFixed(8)},${toWgsResult.data.lat.toFixed(8)}`} />
              </div>
              <p className="mt-1 text-2xl font-bold text-brand-700" style={{ fontVariantNumeric: "tabular-nums" }}>
                {toWgsResult.data.lng.toFixed(8)}, {toWgsResult.data.lat.toFixed(8)}
              </p>
              <p className="mt-2 text-xs text-brand-400">基于 Snyder 公式逆向求解，精度优于 1cm</p>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
