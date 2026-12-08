"use client";

import { useEffect, useMemo, useState } from "react";
import { sphericalArea, formatArea, type AreaUnit } from "@/lib/geo";
import { readHashState } from "@/lib/share";
import { ShareButton } from "@/components/ShareButton";
import { useLang, useT } from "@/components/LangProvider";

const copy = {
  zh: {
    vertices: (n: number) => `多边形顶点（${n} 个）`,
    addPoint: "+ 添加点",
    lng: "经度",
    lat: "纬度",
    deletePoint: "删除",
    vertexHint: "顶点按顺序连接形成闭合多边形，首尾自动相连",
    liveCalc: "实时计算",
    areaTitle: "球面多边形面积",
    areaNote: "基于地球平均半径（6371008.8m），适用于地块/行政区面积估算",
    errInvalid: "所有点的经纬度必须为有效数字",
    errLngRange: "经度范围需在 -180 ~ 180 之间",
    errLatRange: "纬度范围需在 -90 ~ 90 之间",
    errMinPoints: "至少需要 3 个点",
    unitM2: "平方米",
    unitKm2: "平方千米",
    unitMu: "亩",
    unitHa: "公顷",
    unitAcre: "英亩",
  },
  en: {
    vertices: (n: number) => `Polygon vertices (${n})`,
    addPoint: "+ Add point",
    lng: "Longitude",
    lat: "Latitude",
    deletePoint: "Delete",
    vertexHint: "Vertices are connected in order to form a closed polygon; the last connects to the first automatically",
    liveCalc: "Live calculation",
    areaTitle: "Spherical polygon area",
    areaNote: "Based on Earth's mean radius (6,371,008.8 m); suitable for parcel or administrative area estimates",
    errInvalid: "All points must have valid longitude and latitude",
    errLngRange: "Longitude must be between -180 and 180",
    errLatRange: "Latitude must be between -90 and 90",
    errMinPoints: "At least 3 points are required",
    unitM2: "m²",
    unitKm2: "km²",
    unitMu: "mu",
    unitHa: "ha",
    unitAcre: "acre",
  },
};

type Pt = { lng: string; lat: string };

export function AreaCalculator() {
  const lang = useLang();
  const t = useT(copy);
  const [pts, setPts] = useState<Pt[]>([
    { lng: "116.404", lat: "39.915" },
    { lng: "116.504", lat: "39.915" },
    { lng: "116.504", lat: "39.815" },
    { lng: "116.404", lat: "39.815" },
  ]);
  const [unit, setUnit] = useState<AreaUnit>("km2");

  // 分享链接还原：#s={"p":[[lng,lat],...]}
  useEffect(() => {
    const shared = readHashState<{ p?: [number, number][] }>();
    if (shared?.p && shared.p.length >= 3) {
      const pts = shared.p
        .filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
        .map(([lng, lat]) => ({ lng: String(lng), lat: String(lat) }));
      if (pts.length >= 3) setPts(pts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (i: number, key: "lng" | "lat", v: string) => {
    setPts((prev) => prev.map((p, idx) => (idx === i ? { ...p, [key]: v } : p)));
  };
  const addPt = () => setPts((prev) => [...prev, { lng: "", lat: "" }]);
  const removePt = (i: number) => setPts((prev) => prev.filter((_, idx) => idx !== i));

  const { error, area } = useMemo(() => {
    const parsed = pts.map((p) => ({ lng: parseFloat(p.lng), lat: parseFloat(p.lat) }));
    if (parsed.some((p) => Number.isNaN(p.lng) || Number.isNaN(p.lat))) {
      return { error: t.errInvalid, area: null };
    }
    if (parsed.some((p) => p.lng < -180 || p.lng > 180)) {
      return { error: t.errLngRange, area: null };
    }
    if (parsed.some((p) => p.lat < -90 || p.lat > 90)) {
      return { error: t.errLatRange, area: null };
    }
    if (parsed.length < 3) {
      return { error: t.errMinPoints, area: null };
    }
    return { error: "", area: sphericalArea(parsed) };
  }, [pts, t]);

  const units: AreaUnit[] = ["m2", "km2", "mu", "ha", "acre"];
  const unitText: Record<AreaUnit, string> = {
    m2: t.unitM2,
    km2: t.unitKm2,
    mu: t.unitMu,
    ha: t.unitHa,
    acre: t.unitAcre,
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-700">{t.vertices(pts.length)}</p>
          <button type="button" onClick={addPt} className="text-sm font-medium text-brand-600 transition hover:text-brand-700">
            {t.addPoint}
          </button>
        </div>
        <div className="space-y-2">
          {pts.map((p, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-6 shrink-0 text-center text-xs font-mono text-slate-400">{i + 1}</span>
              <input
                type="number"
                step="any"
                value={p.lng}
                onChange={(e) => update(i, "lng", e.target.value)}
                placeholder={t.lng}
                className="input-field"
              />
              <input
                type="number"
                step="any"
                value={p.lat}
                onChange={(e) => update(i, "lat", e.target.value)}
                placeholder={t.lat}
                className="input-field"
              />
              {pts.length > 3 && (
                <button
                  type="button"
                  onClick={() => removePt(i)}
                  className="shrink-0 text-slate-400 transition hover:text-red-500"
                  aria-label={t.deletePoint}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400">{t.vertexHint}</p>
      </div>

      <div className="flex items-center justify-between">
        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : (
          <p className="text-sm text-slate-400">{t.liveCalc}</p>
        )}
        <div className="flex items-center gap-2">
          <ShareButton
            getState={() => ({
              p: pts
                .map((p) => [parseFloat(p.lng), parseFloat(p.lat)] as [number, number])
                .filter(([lo, la]) => Number.isFinite(lo) && Number.isFinite(la)),
            })}
          />
          <div className="inline-flex flex-wrap justify-end gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            {units.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  unit === u ? "bg-white text-brand-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {unitText[u]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {area !== null && (
        <div className="rounded-xl border border-brand-300 bg-brand-50 p-5 ring-1 ring-brand-200">
          <p className="text-xs text-brand-600">{t.areaTitle}</p>
          <p className="mt-1 text-3xl font-bold text-brand-700" style={{ fontVariantNumeric: "tabular-nums" }}>
            {formatArea(area, unit, lang)}
          </p>
          <p className="mt-1 text-xs text-brand-400">{t.areaNote}</p>
        </div>
      )}
    </div>
  );
}
