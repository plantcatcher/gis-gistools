"use client";

import { useMemo, useState } from "react";
import { sphericalArea, formatArea, areaUnitLabels, type AreaUnit } from "@/lib/geo";

type Pt = { lng: string; lat: string };

export function AreaCalculator() {
  const [pts, setPts] = useState<Pt[]>([
    { lng: "116.404", lat: "39.915" },
    { lng: "116.504", lat: "39.915" },
    { lng: "116.504", lat: "39.815" },
    { lng: "116.404", lat: "39.815" },
  ]);
  const [unit, setUnit] = useState<AreaUnit>("km2");

  const update = (i: number, key: "lng" | "lat", v: string) => {
    setPts((prev) => prev.map((p, idx) => (idx === i ? { ...p, [key]: v } : p)));
  };
  const addPt = () => setPts((prev) => [...prev, { lng: "", lat: "" }]);
  const removePt = (i: number) => setPts((prev) => prev.filter((_, idx) => idx !== i));

  const { error, area } = useMemo(() => {
    const parsed = pts.map((p) => ({ lng: parseFloat(p.lng), lat: parseFloat(p.lat) }));
    if (parsed.some((p) => Number.isNaN(p.lng) || Number.isNaN(p.lat))) {
      return { error: "所有点的经纬度必须为有效数字", area: null };
    }
    if (parsed.some((p) => p.lng < -180 || p.lng > 180)) {
      return { error: "经度范围需在 -180 ~ 180 之间", area: null };
    }
    if (parsed.some((p) => p.lat < -90 || p.lat > 90)) {
      return { error: "纬度范围需在 -90 ~ 90 之间", area: null };
    }
    if (parsed.length < 3) {
      return { error: "至少需要 3 个点", area: null };
    }
    return { error: "", area: sphericalArea(parsed) };
  }, [pts]);

  const units: AreaUnit[] = ["m2", "km2", "mu", "ha", "acre"];

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-700">多边形顶点（{pts.length} 个）</p>
          <button type="button" onClick={addPt} className="text-sm font-medium text-brand-600 transition hover:text-brand-700">
            + 添加点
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
                placeholder="经度"
                className="input-field"
              />
              <input
                type="number"
                step="any"
                value={p.lat}
                onChange={(e) => update(i, "lat", e.target.value)}
                placeholder="纬度"
                className="input-field"
              />
              {pts.length > 3 && (
                <button
                  type="button"
                  onClick={() => removePt(i)}
                  className="shrink-0 text-slate-400 transition hover:text-red-500"
                  aria-label="删除"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400">顶点按顺序连接形成闭合多边形，首尾自动相连</p>
      </div>

      <div className="flex items-center justify-between">
        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : (
          <p className="text-sm text-slate-400">实时计算</p>
        )}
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
              {areaUnitLabels[u]}
            </button>
          ))}
        </div>
      </div>

      {area !== null && (
        <div className="rounded-xl border border-brand-300 bg-brand-50 p-5 ring-1 ring-brand-200">
          <p className="text-xs text-brand-600">球面多边形面积</p>
          <p className="mt-1 text-3xl font-bold text-brand-700" style={{ fontVariantNumeric: "tabular-nums" }}>
            {formatArea(area, unit)}
          </p>
          <p className="mt-1 text-xs text-brand-400">基于地球平均半径（6371008.8m），适用于地块/行政区面积估算</p>
        </div>
      )}
    </div>
  );
}
