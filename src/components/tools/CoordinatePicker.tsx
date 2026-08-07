"use client";

import { useMemo, useState } from "react";
import { MapPicker } from "@/components/MapPicker";
import { convertAll, type CoordSystem } from "@/lib/coord/transform";
import { toDMS, formatDMS } from "@/lib/coord/dms";
import { BASEMAPS, type BasemapId } from "@/lib/basemap";

const SYS_LABEL: Record<CoordSystem, string> = {
  WGS84: "WGS84 (GPS)",
  GCJ02: "GCJ02 (火星)",
  BD09: "BD09 (百度)",
};

function CoordRow({
  label,
  lng,
  lat,
  badge,
}: {
  label: string;
  lng: number;
  lat: number;
  badge?: string;
}) {
  const dmsLng = formatDMS(toDMS(lng, false));
  const dmsLat = formatDMS(toDMS(lat, true));
  const line = `${lng.toFixed(6)}, ${lat.toFixed(6)}`;
  const copy = (s: string) => navigator.clipboard?.writeText(s);
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
          {label}
          {badge && (
            <span className="rounded bg-brand-600/10 px-1.5 py-0.5 text-[11px] font-medium text-brand-700">
              {badge}
            </span>
          )}
        </span>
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
  const [baseMap, setBaseMap] = useState<BasemapId>("osm");

  const source = useMemo(() => {
    if (picked) return picked;
    const lng = parseFloat(manualLng);
    const lat = parseFloat(manualLat);
    if (Number.isFinite(lng) && Number.isFinite(lat)) return { lng, lat };
    return null;
  }, [picked, manualLng, manualLat]);

  const srcCoord = BASEMAPS[baseMap].coord;
  // picked / source 始终为 WGS84（物理真实位置），结果统一由 WGS84 换算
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
        在地图上单击任意位置拾取坐标；或直接在下方手动输入经纬度。地图左上角可切换底图：国内网络推荐「高德地图（国内）」加载更稳。切换底图后，拾取到的坐标会按该底图的坐标系换算，并自动标注「底图坐标系」。
      </p>

      <MapPicker
        position={picked}
        baseMap={baseMap}
        onPick={(lng, lat) => setPicked({ lng, lat })}
        onBaseMapChange={setBaseMap}
      />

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
          {(
            [
              srcCoord,
              ...(["WGS84", "GCJ02", "BD09"] as CoordSystem[]).filter(
                (s) => s !== srcCoord
              ),
            ] as CoordSystem[]
          ).map((sys, i) => (
            <CoordRow
              key={sys}
              label={SYS_LABEL[sys]}
              lng={result[sys].lng}
              lat={result[sys].lat}
              badge={i === 0 ? "底图坐标系" : undefined}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">尚未拾取或输入坐标。</p>
      )}
    </div>
  );
}
