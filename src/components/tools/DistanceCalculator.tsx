"use client";

import { useEffect, useMemo, useState } from "react";
import {
  haversine,
  vincenty,
  formatDistance,
  type DistanceUnit,
} from "@/lib/geo";
import { readHashState } from "@/lib/share";
import { ShareButton } from "@/components/ShareButton";
import { useLang, useT } from "@/components/LangProvider";

const copy = {
  zh: {
    lngLabel: "经度 (lng)",
    latLabel: "纬度 (lat)",
    lngPlaceholder: "如 116.404",
    latPlaceholder: "如 39.915",
    start: "起点 A",
    end: "终点 B",
    liveCalc: "实时计算",
    havTitle: "Haversine 球面距离",
    havNote: "基于地球平均半径，快速估算",
    vinTitle: "Vincenty 椭球距离（精确）",
    vinNote: "基于 WGS84 椭球，精度 < 1mm",
    errInvalid: "请输入有效的数字",
    errLngRange: "经度范围需在 -180 ~ 180 之间",
    errLatRange: "纬度范围需在 -90 ~ 90 之间",
    unitM: "米",
    unitKm: "千米",
    unitMi: "英里",
    unitNmi: "海里",
  },
  en: {
    lngLabel: "Longitude (lng)",
    latLabel: "Latitude (lat)",
    lngPlaceholder: "e.g. 116.404",
    latPlaceholder: "e.g. 39.915",
    start: "Start A",
    end: "End B",
    liveCalc: "Live calculation",
    havTitle: "Haversine great-circle distance",
    havNote: "Based on Earth's mean radius; quick estimate",
    vinTitle: "Vincenty ellipsoidal distance (precise)",
    vinNote: "Based on the WGS84 ellipsoid; accuracy < 1 mm",
    errInvalid: "Please enter valid numbers",
    errLngRange: "Longitude must be between -180 and 180",
    errLatRange: "Latitude must be between -90 and 90",
    unitM: "m",
    unitKm: "km",
    unitMi: "mi",
    unitNmi: "nmi",
  },
};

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
  const t = useT(copy);
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="mb-3 text-sm font-medium text-slate-700">{label}</p>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">{t.lngLabel}</span>
          <input
            type="number"
            step="any"
            value={lng}
            onChange={(e) => onLng(e.target.value)}
            placeholder={t.lngPlaceholder}
            className="input-field"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">{t.latLabel}</span>
          <input
            type="number"
            step="any"
            value={lat}
            onChange={(e) => onLat(e.target.value)}
            placeholder={t.latPlaceholder}
            className="input-field"
          />
        </label>
      </div>
    </div>
  );
}

export function DistanceCalculator() {
  const lang = useLang();
  const t = useT(copy);
  const [lng1, setLng1] = useState("116.404");
  const [lat1, setLat1] = useState("39.915");
  const [lng2, setLng2] = useState("121.474");
  const [lat2, setLat2] = useState("31.230");
  const [unit, setUnit] = useState<DistanceUnit>("km");

  // 分享链接还原：#s={"p":[[lng1,lat1],[lng2,lat2]]}
  useEffect(() => {
    const shared = readHashState<{ p?: [number, number][] }>();
    if (shared?.p && shared.p.length >= 2) {
      const [[lo1, la1], [lo2, la2]] = shared.p;
      if ([lo1, la1, lo2, la2].every(Number.isFinite)) {
        setLng1(String(lo1));
        setLat1(String(la1));
        setLng2(String(lo2));
        setLat2(String(la2));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { error, hav, vin } = useMemo(() => {
    const lo1 = parseFloat(lng1);
    const la1 = parseFloat(lat1);
    const lo2 = parseFloat(lng2);
    const la2 = parseFloat(lat2);
    if ([lo1, la1, lo2, la2].some(Number.isNaN)) {
      return { error: t.errInvalid, hav: null, vin: null };
    }
    if (lo1 < -180 || lo1 > 180 || lo2 < -180 || lo2 > 180) {
      return { error: t.errLngRange, hav: null, vin: null };
    }
    if (la1 < -90 || la1 > 90 || la2 < -90 || la2 > 90) {
      return { error: t.errLatRange, hav: null, vin: null };
    }
    const p1 = { lng: lo1, lat: la1 };
    const p2 = { lng: lo2, lat: la2 };
    return { error: "", hav: haversine(p1, p2), vin: vincenty(p1, p2) };
  }, [lng1, lat1, lng2, lat2, t]);

  const swap = () => {
    setLng1(lng2); setLat1(lat2); setLng2(lng1); setLat2(lat1);
  };

  const units: DistanceUnit[] = ["m", "km", "mi", "nmi"];
  const unitText: Record<DistanceUnit, string> = {
    m: t.unitM,
    km: t.unitKm,
    mi: t.unitMi,
    nmi: t.unitNmi,
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CoordInput label={t.start} lng={lng1} lat={lat1} onLng={setLng1} onLat={setLat1} />
        <CoordInput label={t.end} lng={lng2} lat={lat2} onLng={setLng2} onLat={setLat2} />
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
              p: [
                [parseFloat(lng1), parseFloat(lat1)],
                [parseFloat(lng2), parseFloat(lat2)],
              ],
            })}
          />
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
                {unitText[u]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {hav !== null && vin !== null && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-400">{t.havTitle}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900" style={{ fontVariantNumeric: "tabular-nums" }}>
              {formatDistance(hav, unit, lang)}
            </p>
            <p className="mt-1 text-xs text-slate-400">{t.havNote}</p>
          </div>
          <div className="rounded-xl border border-brand-300 bg-brand-50 p-5 ring-1 ring-brand-200">
            <p className="text-xs text-brand-600">{t.vinTitle}</p>
            <p className="mt-1 text-2xl font-bold text-brand-700" style={{ fontVariantNumeric: "tabular-nums" }}>
              {formatDistance(vin, unit, lang)}
            </p>
            <p className="mt-1 text-xs text-brand-400">{t.vinNote}</p>
          </div>
        </div>
      )}
    </div>
  );
}
