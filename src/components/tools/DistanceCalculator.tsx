"use client";

import { useMemo, useState } from "react";
import {
  haversine,
  vincenty,
  formatDistance,
  unitLabels,
  type DistanceUnit,
} from "@/lib/geo";

type PointKey = "p1" | "p2";

function CoordInput({
  label,
  lng,
  lat,
  onLng,
  onLat,
}: {
  label: string;
  lng: string;
  lat: string;
  onLng: (v: string) => void;
  onLat: (v: string) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="mb-3 text-sm font-medium text-slate-700">{label}</p>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">经度 (lng)</span>
          <input
            type="number"
            step="any"
            value={lng}
            onChange={(e) => onLng(e.target.value)}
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
            onChange={(e) => onLat(e.target.value)}
            placeholder="如 39.915"
            className="input-field"
          />
        </label>
      </div>
    </div>
  );
}

export function DistanceCalculator() {
  const [lng1, setLng1] = useState("116.404");
  const [lat1, setLat1] = useState("39.915");
  const [lng2, setLng2] = useState("121.474");
  const [lat2, setLat2] = useState("31.230");
  const [unit, setUnit] = useState<DistanceUnit>("km");

  const { error, hav, vin } = useMemo(() => {
    const lo1 = parseFloat(lng1);
    const la1 = parseFloat(lat1);
    const lo2 = parseFloat(lng2);
    const la2 = parseFloat(lat2);
    if ([lo1, la1, lo2, la2].some(Number.isNaN)) {
      return { error: "请输入有效的数字", hav: null, vin: null };
    }
    if (lo1 < -180 || lo1 > 180 || lo2 < -180 || lo2 > 180) {
      return { error: "经度范围需在 -180 ~ 180 之间", hav: null, vin: null };
    }
    if (la1 < -90 || la1 > 90 || la2 < -90 || la2 > 90) {
      return { error: "纬度范围需在 -90 ~ 90 之间", hav: null, vin: null };
    }
    const p1 = { lng: lo1, lat: la1 };
    const p2 = { lng: lo2, lat: la2 };
    return { error: "", hav: haversine(p1, p2), vin: vincenty(p1, p2) };
  }, [lng1, lat1, lng2, lat2]);

  const swap = () => {
    setLng1(lng2); setLat1(lat2); setLng2(lng1); setLat2(lat1);
  };

  const units: DistanceUnit[] = ["m", "km", "mi", "nmi"];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CoordInput label="起点 A" lng={lng1} lat={lat1} onLng={setLng1} onLat={setLat1} />
        <CoordInput label="终点 B" lng={lng2} lat={lat2} onLng={setLng2} onLat={setLat2} />
      </div>

      <div className="flex items-center justify-between">
        {error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : (
          <p className="text-sm text-slate-400">实时计算</p>
        )}
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          {units.map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                unit === u ? "bg-white text-brand-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {unitLabels[u]}
            </button>
          ))}
        </div>
      </div>

      {hav !== null && vin !== null && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-400">Haversine 球面距离</p>
            <p className="mt-1 text-2xl font-bold text-slate-900" style={{ fontVariantNumeric: "tabular-nums" }}>
              {formatDistance(hav, unit)}
            </p>
            <p className="mt-1 text-xs text-slate-400">基于地球平均半径，快速估算</p>
          </div>
          <div className="rounded-xl border border-brand-300 bg-brand-50 p-5 ring-1 ring-brand-200">
            <p className="text-xs text-brand-600">Vincenty 椭球距离（精确）</p>
            <p className="mt-1 text-2xl font-bold text-brand-700" style={{ fontVariantNumeric: "tabular-nums" }}>
              {formatDistance(vin, unit)}
            </p>
            <p className="mt-1 text-xs text-brand-400">基于 WGS84 椭球，精度 &lt; 1mm</p>
          </div>
        </div>
      )}
    </div>
  );
}
