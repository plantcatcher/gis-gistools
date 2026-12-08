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
import { useLang, useT } from "@/components/LangProvider";

type Mode = "mercator" | "gauss" | "datum";

const copy = {
  zh: {
    modeGauss: "高斯-克吕格 (CGCS2000)",
    modeMercator: "Web Mercator (EPSG:3857)",
    modeDatum: "七参数基准变换",
    band: "分带",
    band3: "3° 带",
    band6: "6° 带",
    zone: "带号",
    lng: "经度 lng",
    lat: "纬度 lat",
    forwardTitle: "正算：经纬度 → 投影坐标",
    meters: "(米)",
    errLatLng: "请输入有效经纬度",
    projX: "投影 X",
    projY: "投影 Y",
    inverseTitle: "反算：投影坐标 → 经纬度",
    errProj: "请输入有效投影坐标",
    preset: "预设",
    rotX: "旋转 X (″)",
    rotY: "旋转 Y (″)",
    rotZ: "旋转 Z (″)",
    scale: "尺度 (ppm)",
    datumResult: "变换结果（目标基准经纬度）",
    datumNote: "预设参数为区域近似经验值，实际工程请以地方测绘部门公布参数为准。",
  },
  en: {
    modeGauss: "Gauss-Krüger (CGCS2000)",
    modeMercator: "Web Mercator (EPSG:3857)",
    modeDatum: "7-parameter datum transform",
    band: "Band",
    band3: "3° zone",
    band6: "6° zone",
    zone: "Zone",
    lng: "Longitude lng",
    lat: "Latitude lat",
    forwardTitle: "Forward: coordinates → projected",
    meters: "(meters)",
    errLatLng: "Please enter valid coordinates",
    projX: "Projected X",
    projY: "Projected Y",
    inverseTitle: "Inverse: projected → coordinates",
    errProj: "Please enter valid projected coordinates",
    preset: "Preset",
    rotX: "Rotation X (″)",
    rotY: "Rotation Y (″)",
    rotZ: "Rotation Z (″)",
    scale: "Scale (ppm)",
    datumResult: "Result (target datum coordinates)",
    datumNote: "Preset parameters are approximate regional values; for production work use parameters published by the local surveying authority.",
  },
};

function num(s: string): number | null {
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

export function ProjectionConverter() {
  const lang = useLang();
  const t = useT(copy);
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
      const r = gkForward(L, A, band, z, lang);
      return { x: r.x, y: r.y, name: r.name };
    }
    return null;
  }, [mode, lng, lat, band, zone, lang]);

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
          ["gauss", t.modeGauss],
          ["mercator", t.modeMercator],
          ["datum", t.modeDatum],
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
                  <label className="mb-1 block text-xs font-medium text-slate-600">{t.band}</label>
                  <select className="input-field w-auto" value={band} onChange={(e) => setBand(e.target.value as GkBand)}>
                    <option value="3">{t.band3}</option>
                    <option value="6">{t.band6}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">{t.zone}</label>
                  <input className="input-field w-20 font-mono" value={zone} onChange={(e) => setZone(e.target.value)} />
                </div>
              </>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">{t.lng}</label>
              <input className="input-field w-36 font-mono" value={lng} onChange={(e) => setLng(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">{t.lat}</label>
              <input className="input-field w-36 font-mono" value={lat} onChange={(e) => setLat(e.target.value)} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="mb-1 text-sm font-medium text-slate-700">
              {t.forwardTitle} {fwd?.name ? `(${fwd.name})` : t.meters}
            </p>
            {fwd ? (
              <p className="font-mono text-sm text-slate-900">X = {fwd.x.toFixed(3)} m　Y = {fwd.y.toFixed(3)} m</p>
            ) : (
              <p className="text-sm text-slate-500">{t.errLatLng}</p>
            )}
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">{t.projX}</label>
              <input className="input-field w-36 font-mono" value={px} onChange={(e) => setPx(e.target.value)} placeholder="500000" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">{t.projY}</label>
              <input className="input-field w-36 font-mono" value={py} onChange={(e) => setPy(e.target.value)} placeholder="4415000" />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="mb-1 text-sm font-medium text-slate-700">{t.inverseTitle}</p>
            {inv ? (
              <p className="font-mono text-sm text-slate-900">lng = {inv.lng.toFixed(6)}　lat = {inv.lat.toFixed(6)}</p>
            ) : (
              <p className="text-sm text-slate-500">{t.errProj}</p>
            )}
          </div>
        </div>
      )}

      {mode === "datum" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">{t.preset}</label>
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
              <label className="mb-1 block text-xs font-medium text-slate-600">{t.lng}</label>
              <input className="input-field w-36 font-mono" value={lng} onChange={(e) => setLng(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">{t.lat}</label>
              <input className="input-field w-36 font-mono" value={lat} onChange={(e) => setLat(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([
              ["dx", "ΔX (m)"],
              ["dy", "ΔY (m)"],
              ["dz", "ΔZ (m)"],
              ["rx", t.rotX],
              ["ry", t.rotY],
              ["rz", t.rotZ],
              ["scale", t.scale],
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
            <p className="mb-1 text-sm font-medium text-slate-700">{t.datumResult}</p>
            {datumResult ? (
              <p className="font-mono text-sm text-slate-900">
                lng = {datumResult.lng.toFixed(8)}　lat = {datumResult.lat.toFixed(8)}　Δ ={" "}
                {Math.hypot(datumResult.lng - (num(lng) ?? 0), datumResult.lat - (num(lat) ?? 0)).toFixed(8)}°
              </p>
            ) : (
              <p className="text-sm text-slate-500">{t.errLatLng}</p>
            )}
            <p className="mt-1 text-xs text-slate-500">
              {t.datumNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
