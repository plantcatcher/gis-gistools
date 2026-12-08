"use client";

import { useMemo, useState } from "react";
import { wgs84ToUtm, utmToWgs84, utmZoneFromLng, formatUtm, type UTMCoord } from "@/lib/geo";
import { useT } from "@/components/LangProvider";

const copy = {
  zh: {
    copied: "已复制",
    copyLabel: "复制",
    modeToUtm: "经纬度 → UTM",
    modeToWgs: "UTM → 经纬度",
    lng: "经度 (lng)",
    lat: "纬度 (lat)",
    errNumber: "请输入有效数字",
    errLngRange: "经度范围 -180 ~ 180",
    errLatRange: "UTM 纬度范围 -80 ~ 84",
    errConvert: "转换失败",
    errZone: "带号需为 1~60 的整数",
    utmCoord: "UTM 坐标",
    zoneLabel: "带号",
    northHemi: "北半球",
    southHemi: "南半球",
    easting: "东移 (Easting)",
    northing: "北移 (Northing)",
    centralMeridian: "中央经线",
    zone: "带号 (1-60)",
    hemisphere: "半球",
    hemiN: "北半球 N",
    hemiS: "南半球 S",
    wgsCoord: "WGS84 经纬度",
    precisionHint: "基于 Snyder 公式逆向求解，精度优于 1cm",
  },
  en: {
    copied: "Copied",
    copyLabel: "Copy",
    modeToUtm: "Lat/Lng → UTM",
    modeToWgs: "UTM → Lat/Lng",
    lng: "Longitude (lng)",
    lat: "Latitude (lat)",
    errNumber: "Please enter a valid number",
    errLngRange: "Longitude range: -180 to 180",
    errLatRange: "UTM latitude range: -80 to 84",
    errConvert: "Conversion failed",
    errZone: "Zone must be an integer from 1 to 60",
    utmCoord: "UTM coordinates",
    zoneLabel: "Zone",
    northHemi: "Northern Hemisphere",
    southHemi: "Southern Hemisphere",
    easting: "Easting",
    northing: "Northing",
    centralMeridian: "Central meridian",
    zone: "Zone (1-60)",
    hemisphere: "Hemisphere",
    hemiN: "Northern N",
    hemiS: "Southern S",
    wgsCoord: "WGS84 coordinates",
    precisionHint: "Solved by inverse Snyder formulas, accuracy better than 1 cm",
  },
};

function CopyBtn({ text }: { text: string }) {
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
        } catch { /* */ }
      }}
      className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
    >
      {copied ? t.copied : t.copyLabel}
    </button>
  );
}

export function UtmConverter() {
  const t = useT(copy);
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
    if (Number.isNaN(lo) || Number.isNaN(la)) return { error: t.errNumber, data: null };
    if (lo < -180 || lo > 180) return { error: t.errLngRange, data: null };
    if (la < -80 || la > 84) return { error: t.errLatRange, data: null };
    try {
      return { error: "", data: wgs84ToUtm(lo, la) };
    } catch {
      return { error: t.errConvert, data: null };
    }
  }, [lng, lat, t]);

  const toWgsResult = useMemo(() => {
    const z = parseInt(zone, 10);
    const e = parseFloat(easting);
    const n = parseFloat(northing);
    if (Number.isNaN(z) || z < 1 || z > 60) return { error: t.errZone, data: null };
    if (Number.isNaN(e) || Number.isNaN(n)) return { error: t.errNumber, data: null };
    try {
      return { error: "", data: utmToWgs84(z, hemi, e, n) };
    } catch {
      return { error: t.errConvert, data: null };
    }
  }, [zone, hemi, easting, northing, t]);

  return (
    <div className="space-y-5">
      {/* 模式切换 */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
        {([["toUtm", t.modeToUtm], ["toWgs", t.modeToWgs]] as const).map(([m, label]) => (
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
              <span className="mb-1 block text-xs text-slate-500">{t.lng}</span>
              <input type="number" step="any" value={lng} onChange={(e) => setLng(e.target.value)} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">{t.lat}</span>
              <input type="number" step="any" value={lat} onChange={(e) => setLat(e.target.value)} className="input-field" />
            </label>
          </div>
          {toUtmResult.error ? (
            <p className="text-sm text-red-600">{toUtmResult.error}</p>
          ) : toUtmResult.data ? (
            <div className="rounded-xl border border-brand-300 bg-brand-50 p-5 ring-1 ring-brand-200">
              <div className="flex items-center justify-between">
                <p className="text-xs text-brand-600">{t.utmCoord}</p>
                <CopyBtn text={formatUtm(toUtmResult.data)} />
              </div>
              <p className="mt-1 text-2xl font-bold text-brand-700" style={{ fontVariantNumeric: "tabular-nums" }}>
                {formatUtm(toUtmResult.data)}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                <dt className="text-slate-400">{t.zoneLabel}</dt>
                <dd className="text-right font-mono text-slate-700">{toUtmResult.data.zone} ({toUtmResult.data.hemisphere === "N" ? t.northHemi : t.southHemi})</dd>
                <dt className="text-slate-400">{t.easting}</dt>
                <dd className="text-right font-mono text-slate-700">{toUtmResult.data.easting.toFixed(2)} m</dd>
                <dt className="text-slate-400">{t.northing}</dt>
                <dd className="text-right font-mono text-slate-700">{toUtmResult.data.northing.toFixed(2)} m</dd>
                <dt className="text-slate-400">{t.centralMeridian}</dt>
                <dd className="text-right font-mono text-slate-700">{toUtmResult.data.centralMeridian}°E</dd>
              </dl>
            </div>
          ) : null}
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">{t.zone}</span>
              <input type="number" value={zone} onChange={(e) => setZone(e.target.value)} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">{t.hemisphere}</span>
              <select
                value={hemi}
                onChange={(e) => setHemi(e.target.value as "N" | "S")}
                className="input-field"
              >
                <option value="N">{t.hemiN}</option>
                <option value="S">{t.hemiS}</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">{t.easting}</span>
              <input type="number" step="any" value={easting} onChange={(e) => setEasting(e.target.value)} className="input-field" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-500">{t.northing}</span>
              <input type="number" step="any" value={northing} onChange={(e) => setNorthing(e.target.value)} className="input-field" />
            </label>
          </div>
          {toWgsResult.error ? (
            <p className="text-sm text-red-600">{toWgsResult.error}</p>
          ) : toWgsResult.data ? (
            <div className="rounded-xl border border-brand-300 bg-brand-50 p-5 ring-1 ring-brand-200">
              <div className="flex items-center justify-between">
                <p className="text-xs text-brand-600">{t.wgsCoord}</p>
                <CopyBtn text={`${toWgsResult.data.lng.toFixed(8)},${toWgsResult.data.lat.toFixed(8)}`} />
              </div>
              <p className="mt-1 text-2xl font-bold text-brand-700" style={{ fontVariantNumeric: "tabular-nums" }}>
                {toWgsResult.data.lng.toFixed(8)}, {toWgsResult.data.lat.toFixed(8)}
              </p>
              <p className="mt-2 text-xs text-brand-400">{t.precisionHint}</p>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
