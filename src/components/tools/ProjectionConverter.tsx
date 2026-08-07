"use client";

import { useMemo, useState } from "react";
import {
  wgs84ToMercator,
  mercatorToWgs84,
  gkForward,
  gkInverse,
  datumTransform,
  DATUM_PRESETS,
  type GkBand,
  type DatumParams,
} from "@/lib/geo";

type Mode = "mercator" | "gauss" | "datum";

function num(s: string): number | null {
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

export function ProjectionConverter() {
  const [mode, setMode] = useState<Mode>("gauss");
  const [band, setBand] = useState<GkBand>("3");
  const [zone, setZone] = useState("40");

  // 经纬度 → 投影
  const [lng, setLng] = useState("116.3974");
  const [lat, setLat] = useState("39.9087");
  // 投影 → 经纬度
  const [px, setPx] = useState("");
  const [py, setPy] = useState("");

  // 基准变换参数
  const [preset, setPreset] = useState("CGCS2000_to_WGS84");
  const [params, setParams] = useState<DatumParams>(DATUM_PRESETS.CGCS2000_to_WGS84);

  const fwd = useMemo(() => {
    const L = num(lng);
    const A = num(lat);
    if (L == null || A == null) return null;
    if (mode === "mercator") {
      const [x, y] = wgs84ToMercator(L, A);
      return { x, y };
    }
    if (mode === "gauss") {
      const z = num(zone);
      if (z == null) return null;
      const r = gkForward(L, A, band, z);
      return { x: r.x, y: r.y, name: r.name };
    }
    return null;
  }, [mode, lng, lat, band, zone]);

  const inv = useMemo(() => {
    const X = num(px);
    const Y = num(py);
    if (X == null || Y == null) return null;
    if (mode === "mercator") {
      const [l, a] = mercatorToWgs84(X, Y);
      return { lng: l, lat: a };
    }
    if (mode === "gauss") {
      const z = num(zone);
      if (z == null) return null;
      const [l, a] = gkInverse(X, Y, band, z);
      return { lng: l, lat: a };
    }
    return null;
  }, [mode, px, py, band, zone]);

  const datumResult = useMemo(() => {
    if (mode !== "datum") return null;
    const L = num(lng);
    const A = num(lat);
    if (L == null || A == null) return null;
    const r = datumTransform(L, A, params);
    return r;
  }, [mode, lng, lat, params]);

  const setParam = (k: keyof DatumParams, v: string) =>
    setParams((p) => ({ ...p, [k]: parseFloat(v) || 0 }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {([
          ["gauss", "高斯-克吕格 (CGCS2000)"],
          ["mercator", "Web Mercator (EPSG:3857)"],
          ["datum", "七参数基准变换"],
        ] as [Mode, string][]).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              mode === m
                ? "border-brand-400 bg-brand-50 text-brand-700"
                : "border-slate-200 text-slate-600 hover:border-brand-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode !== "datum" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            {mode === "gauss" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">分带</label>
                  <select className="input-field w-auto" value={band} onChange={(e) => setBand(e.target.value as GkBand)}>
                    <option value="3">3° 带</option>
                    <option value="6">6° 带</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">带号</label>
                  <input className="input-field w-20 font-mono" value={zone} onChange={(e) => setZone(e.target.value)} />
                </div>
              </>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">经度 lng</label>
              <input className="input-field w-36 font-mono" value={lng} onChange={(e) => setLng(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">纬度 lat</label>
              <input className="input-field w-36 font-mono" value={lat} onChange={(e) => setLat(e.target.value)} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="mb-1 text-sm font-medium text-slate-700">
              正算：经纬度 → 投影坐标 {fwd?.name ? `(${fwd.name})` : "(米)"}
            </p>
            {fwd ? (
              <p className="font-mono text-sm text-slate-900">X = {fwd.x.toFixed(3)} m　Y = {fwd.y.toFixed(3)} m</p>
            ) : (
              <p className="text-sm text-slate-500">请输入有效经纬度</p>
            )}
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">投影 X</label>
              <input className="input-field w-36 font-mono" value={px} onChange={(e) => setPx(e.target.value)} placeholder="500000" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">投影 Y</label>
              <input className="input-field w-36 font-mono" value={py} onChange={(e) => setPy(e.target.value)} placeholder="4415000" />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="mb-1 text-sm font-medium text-slate-700">反算：投影坐标 → 经纬度</p>
            {inv ? (
              <p className="font-mono text-sm text-slate-900">lng = {inv.lng.toFixed(6)}　lat = {inv.lat.toFixed(6)}</p>
            ) : (
              <p className="text-sm text-slate-500">请输入有效投影坐标</p>
            )}
          </div>
        </div>
      )}

      {mode === "datum" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">预设</label>
              <select
                className="input-field w-auto"
                value={preset}
                onChange={(e) => {
                  setPreset(e.target.value);
                  setParams(DATUM_PRESETS[e.target.value]);
                }}
              >
                {Object.keys(DATUM_PRESETS).map((k) => (
                  <option key={k} value={k}>
                    {k.replace(/_/g, " → ")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">经度 lng</label>
              <input className="input-field w-36 font-mono" value={lng} onChange={(e) => setLng(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">纬度 lat</label>
              <input className="input-field w-36 font-mono" value={lat} onChange={(e) => setLat(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([
              ["dx", "ΔX (m)"],
              ["dy", "ΔY (m)"],
              ["dz", "ΔZ (m)"],
              ["rx", "旋转 X (″)"],
              ["ry", "旋转 Y (″)"],
              ["rz", "旋转 Z (″)"],
              ["scale", "尺度 (ppm)"],
            ] as [keyof DatumParams, string][]).map(([k, label]) => (
              <div key={k}>
                <label className="mb-1 block text-xs font-medium text-slate-600">{label}</label>
                <input
                  className="input-field w-full font-mono"
                  value={params[k]}
                  onChange={(e) => setParam(k, e.target.value)}
                />
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="mb-1 text-sm font-medium text-slate-700">变换结果（目标基准经纬度）</p>
            {datumResult ? (
              <p className="font-mono text-sm text-slate-900">
                lng = {datumResult.lng.toFixed(8)}　lat = {datumResult.lat.toFixed(8)}　Δ ={" "}
                {Math.hypot(datumResult.lng - (num(lng) ?? 0), datumResult.lat - (num(lat) ?? 0)).toFixed(8)}°
              </p>
            ) : (
              <p className="text-sm text-slate-500">请输入有效经纬度</p>
            )}
            <p className="mt-1 text-xs text-slate-500">
              预设参数为区域近似经验值，实际工程请以地方测绘部门公布参数为准。
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
