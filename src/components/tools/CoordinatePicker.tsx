"use client";

import { useMemo, useState } from "react";
import { MapPicker } from "@/components/MapPicker";
import { convertAll, type CoordSystem } from "@/lib/coord/transform";
import { toDMS, formatDMS } from "@/lib/coord/dms";

type Sys = CoordSystem;

function CoordRow({ label, lng, lat }: { label: string; lng: number; lat: number }) {
  const dmsLng = formatDMS(toDMS(lng, false));
  const dmsLat = formatDMS(toDMS(lat, true));
  const line = `${lng.toFixed(6)}, ${lat.toFixed(6)}`;
  const copy = (s: string) => navigator.clipboard?.writeText(s);
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <button
          type="button"
          onClick={() => copy(line)}
          className="text-xs font-medium text-brand-700 transition hover:text-brand-600"
        >
          复制
        </button>
      </div>
      <p className="mt-1 font-mono text-sm text-slate-900">{line}</p>
      <p className="mt-0.5 font-mono text-xs text-slate-500">{dmsLat}, {dmsLng}</p>
    </div>
  );
}

export function CoordinatePicker() {
  const [picked, setPicked] = useState<{ lng: number; lat: number } | null>(null);
  const [manualLng, setManualLng] = useState("");
  const [manualLat, setManualLat] = useState("");

  const source = useMemo(() => {
    if (picked) return picked;
    const lng = parseFloat(manualLng);
    const lat = parseFloat(manualLat);
    if (Number.isFinite(lng) && Number.isFinite(lat)) return { lng, lat };
    return null;
  }, [picked, manualLng, manualLat]);

  const result = useMemo(
    () => (source ? convertAll(source, "WGS84") : null),
    [source]
  );

  const applyManual = () => {
    const lng = parseFloat(manualLng);
    const lat = parseFloat(manualLat);
    if (Number.isFinite(lng) && Number.isFinite(lat)) setPicked({ lng, lat });
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">
        在地图上单击任意位置拾取坐标；或直接在下方手动输入经纬度。结果同步给出 WGS84、GCJ02（火星坐标）、BD09（百度坐标）三种坐标系及度分秒。
      </p>

      <MapPicker onPick={(lng, lat) => setPicked({ lng, lat })} />

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">经度 (lng)</label>
          <input
            className="input-field w-40 font-mono"
            placeholder="116.404"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">纬度 (lat)</label>
          <input
            className="input-field w-40 font-mono"
            placeholder="39.915"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
          />
        </div>
        <button type="button" className="btn-primary" onClick={applyManual}>
          定位
        </button>
        <button
          type="button"
          className="text-sm font-medium text-slate-500 transition hover:text-slate-700"
          onClick={() => {
            setPicked(null);
            setManualLng("");
            setManualLat("");
          }}
        >
          清空
        </button>
      </div>

      {result ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <CoordRow label="WGS84 (GPS)" lng={result.WGS84.lng} lat={result.WGS84.lat} />
          <CoordRow label="GCJ02 (火星)" lng={result.GCJ02.lng} lat={result.GCJ02.lat} />
          <CoordRow label="BD09 (百度)" lng={result.BD09.lng} lat={result.BD09.lat} />
        </div>
      ) : (
        <p className="text-sm text-slate-500">尚未拾取或输入坐标。</p>
      )}
    </div>
  );
}
