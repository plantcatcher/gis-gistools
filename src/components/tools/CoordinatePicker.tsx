"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPicker } from "@/components/MapPicker";
import { convertAll, type CoordSystem } from "@/lib/coord/transform";
import { toDMS, formatDMS } from "@/lib/coord/dms";
import { BASEMAPS, type BasemapId } from "@/lib/basemap";
import { readHashState } from "@/lib/share";
import { ShareButton } from "@/components/ShareButton";
import { useLang, useT } from "@/components/LangProvider";

const SYS_LABEL: Record<CoordSystem, Record<"zh" | "en", string>> = {
  WGS84: { zh: "WGS84 (GPS)", en: "WGS84 (GPS)" },
  GCJ02: { zh: "GCJ02 (火星)", en: "GCJ02 (Mars)" },
  BD09: { zh: "BD09 (百度)", en: "BD09 (Baidu)" },
};

const copy = {
  zh: {
    intro:
      "在地图上单击任意位置拾取坐标；或直接在下方手动输入经纬度。地图左上角可切换底图：国内网络推荐「高德地图（国内）」加载更稳。切换底图后，拾取到的坐标会按该底图的坐标系换算，并自动标注「底图坐标系」。",
    lng: "经度 (lng)",
    lat: "纬度 (lat)",
    locate: "定位",
    clear: "清空",
    copyLabel: "复制",
    basemapCoord: "底图坐标系",
    empty: "尚未拾取或输入坐标。",
  },
  en: {
    intro:
      "Click anywhere on the map to pick coordinates, or enter longitude and latitude manually below. Use the top-left control to switch basemaps; on networks in China, AMap (China) loads more reliably. After switching, picked coordinates are converted according to that basemap's coordinate system and labeled \"Basemap CRS\".",
    lng: "Longitude (lng)",
    lat: "Latitude (lat)",
    locate: "Locate",
    clear: "Clear",
    copyLabel: "Copy",
    basemapCoord: "Basemap CRS",
    empty: "No coordinates picked or entered yet.",
  },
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
  const t = useT(copy);
  const dmsLng = formatDMS(toDMS(lng, false));
  const dmsLat = formatDMS(toDMS(lat, true));
  const line = `${lng.toFixed(6)}, ${lat.toFixed(6)}`;
  const copyLine = (s: string) => navigator.clipboard?.writeText(s);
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
          onClick={() => copyLine(line)}
          className="text-xs font-medium text-brand-700 transition hover:text-brand-600"
        >
          {t.copyLabel}
        </button>
      </div>
      <p className="mt-1 font-mono text-sm text-slate-900">{line}</p>
      <p className="mt-0.5 font-mono text-xs text-slate-500">{dmsLat}, {dmsLng}</p>
    </div>
  );
}

export function CoordinatePicker() {
  const t = useT(copy);
  const lang = useLang();
  const [picked, setPicked] = useState<{ lng: number; lat: number } | null>(null);
  const [manualLng, setManualLng] = useState("");
  const [manualLat, setManualLat] = useState("");
  const [baseMap, setBaseMap] = useState<BasemapId>("osm");

  // 分享链接还原：#s={"v":[lng,lat]}
  useEffect(() => {
    const shared = readHashState<{ v?: [number, number] }>();
    if (shared?.v && shared.v.every(Number.isFinite)) {
      const [lng, lat] = shared.v;
      setPicked({ lng, lat });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        {t.intro}
      </p>

      <MapPicker
        position={picked}
        baseMap={baseMap}
        onPick={(lng, lat) => setPicked({ lng, lat })}
        onBaseMapChange={setBaseMap}
      />

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.lng}</label>
          <input
            className="input-field w-40 font-mono"
            placeholder="116.404"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.lat}</label>
          <input
            className="input-field w-40 font-mono"
            placeholder="39.915"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
          />
        </div>
        <button type="button" className="btn-primary" onClick={applyManual}>
          {t.locate}
        </button>
        {source && (
          <ShareButton
            getState={() => ({ v: [Number(source.lng.toFixed(7)), Number(source.lat.toFixed(7))] })}
          />
        )}
        <button
          type="button"
          className="text-sm font-medium text-slate-500 transition hover:text-slate-700"
          onClick={() => {
            setPicked(null);
            setManualLng("");
            setManualLat("");
          }}
        >
          {t.clear}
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
              label={SYS_LABEL[sys][lang]}
              lng={result[sys].lng}
              lat={result[sys].lat}
              badge={i === 0 ? t.basemapCoord : undefined}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">{t.empty}</p>
      )}
    </div>
  );
}
