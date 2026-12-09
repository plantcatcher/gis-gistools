"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { BASEMAPS, basemapStyleFor, swapBasemap, type BasemapId } from "@/lib/basemap";
import { wgs84ToGcj02, gcj02ToWgs84 } from "@/lib/coord/transform";
import { BasemapSwitcher } from "@/components/BasemapSwitcher";
import { loadMaplibre } from "@/lib/maplibre";

// 底图瓦片坐标系 <-> 统一 WGS84 互转。
// 内部所有坐标统一以 WGS84（物理真实位置）存储，仅在绘制/读取时
// 按当前底图坐标系换算，避免切换底图后 marker 错位。
function toWgs84(lng: number, lat: number, coord: "WGS84" | "GCJ02") {
  return coord === "GCJ02" ? gcj02ToWgs84(lng, lat) : { lng, lat };
}
function fromWgs84(lng: number, lat: number, coord: "WGS84" | "GCJ02") {
  return coord === "GCJ02" ? wgs84ToGcj02(lng, lat) : { lng, lat };
}

export function MapPicker({
  position,
  baseMap = "osm",
  onPick,
  onBaseMapChange,
  className,
}: {
  /** 要标记的经纬度（统一为 WGS84） */
  position?: { lng: number; lat: number } | null;
  baseMap?: BasemapId;
  /** 点击地图后回调，返回 WGS84 坐标 */
  onPick: (wgsLng: number, wgsLat: number) => void;
  /** 切换底图回调 */
  onBaseMapChange?: (id: BasemapId) => void;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const markerRef = useRef<import("maplibre-gl").Marker | null>(null);
  const maplibreRef = useRef<typeof import("maplibre-gl") | null>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;
  const baseMapRef = useRef(baseMap);
  baseMapRef.current = baseMap;
  // 跳过首次换底图（创建时已用 baseMap）
  const firstStyleRef = useRef(true);
  // 样式就绪标记：isStyleLoaded() 在瓦片加载中也为 false，不能用来判断
  const readyRef = useRef(false);

  // 创建地图
  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    (async () => {
      const maplibregl = await loadMaplibre();
      if (cancelled || !containerRef.current) return;
      maplibreRef.current = maplibregl;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: basemapStyleFor(baseMapRef.current),
        center: [116.404, 39.915],
        zoom: 4,
      });
      mapRef.current = map;
      const initialBasemap = baseMapRef.current;
      map.addControl(new maplibregl.NavigationControl(), "top-right");
      map.on("load", () => {
        readyRef.current = true;
        // 加载期间切换过底图则补齐
        if (baseMapRef.current !== initialBasemap) swapBasemap(map, baseMapRef.current);
      });
      map.on("click", (e) => {
        const { lng, lat } = e.lngLat;
        // 地图坐标即当前底图坐标系，转回 WGS84 回传
        const wgs = toWgs84(lng, lat, BASEMAPS[baseMapRef.current].coord);
        onPickRef.current(wgs.lng, wgs.lat);
      });
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // 切换底图：只替换底图瓦片源，保留视图与 marker
  useEffect(() => {
    // 先消费首次标记，避免挂载时地图未建好导致首次点击被吞
    if (firstStyleRef.current) {
      firstStyleRef.current = false;
      return;
    }
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    swapBasemap(map, baseMap);
  }, [baseMap]);

  // 标记定位：position(WGS84) -> 当前底图坐标系，切换底图自动重算
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !maplibreRef.current) return;
    const show = position
      ? fromWgs84(position.lng, position.lat, BASEMAPS[baseMap].coord)
      : null;
    if (!show) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }
    if (!markerRef.current) {
      markerRef.current = new maplibreRef.current.Marker({ color: "#0891b2" })
        .setLngLat([show.lng, show.lat])
        .addTo(map);
    } else {
      markerRef.current.setLngLat([show.lng, show.lat]);
    }
  }, [position, baseMap]);

  return (
    <div
      className={
        className ??
        "relative h-96 w-full overflow-hidden rounded-lg border border-slate-200"
      }
    >
      <div ref={containerRef} className="h-full w-full" />
      <BasemapSwitcher value={baseMap} onChange={(id) => onBaseMapChange?.(id)} />
    </div>
  );
}
