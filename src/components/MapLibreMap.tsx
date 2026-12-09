"use client";

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { FeatureCollection, Geometry } from "geojson";
import type { GeoJSONSource, RasterTileSource } from "maplibre-gl";
import { BASEMAPS, basemapStyleFor, type BasemapId } from "@/lib/basemap";
import { transformGeoJSON } from "@/lib/coord/transform";
import { BasemapSwitcher } from "@/components/BasemapSwitcher";
import { loadMaplibre } from "@/lib/maplibre";

export type MapProps = {
  geojson: FeatureCollection | null;
  className?: string;
};

/** 从 GeoJSON 计算边界框 */
function computeBounds(fc: FeatureCollection): [number, number, number, number] | null {
  let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
  let found = false;

  const collect = (coords: number[]) => {
    for (let i = 0; i < coords.length; i += 2) {
      const lng = coords[i];
      const lat = coords[i + 1];
      if (Number.isFinite(lng) && Number.isFinite(lat)) {
        minLng = Math.min(minLng, lng);
        maxLng = Math.max(maxLng, lng);
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
        found = true;
      }
    }
  };

  const walk = (geom: Geometry | null) => {
    if (!geom) return;
    const deep = (arr: unknown) => {
      if (typeof (arr as number[])[0] === "number") {
        collect(arr as number[]);
      } else {
        (arr as unknown[]).forEach(deep);
      }
    };
    if (geom.type === "GeometryCollection") {
      geom.geometries.forEach(walk);
    } else {
      deep((geom as { coordinates: unknown }).coordinates);
    }
  };

  fc.features.forEach((f) => walk(f.geometry));
  return found ? [minLng, minLat, maxLng, maxLat] : null;
}

export function MapLibreMap({ geojson, className }: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const libRef = useRef<typeof import("maplibre-gl") | null>(null);
  const dataRef = useRef<FeatureCollection | null>(geojson);
  const baseMapRef = useRef<BasemapId>("osm");
  const firstStyleRef = useRef(true);
  const [baseMap, setBaseMap] = useState<BasemapId>("osm");
  baseMapRef.current = baseMap;

  dataRef.current = geojson;

  // 适配地图视图到数据范围
  function fitToData(map: import("maplibre-gl").Map) {
    const data = dataRef.current;
    if (!data) return;
    const lib = libRef.current;
    if (!lib) return;
    const bounds = computeBounds(data);
    if (bounds) {
      try {
        map.fitBounds(bounds, { padding: 40, maxZoom: 14 });
      } catch {
        // 忽略
      }
    }
  }

  // 按当前底图坐标系把数据写入图层（贴合底图），不重新 fit
  function applyData(map: import("maplibre-gl").Map) {
    const src = map.getSource("geojson-data");
    if (src && "setData" in src) {
      (src as GeoJSONSource).setData(
        transformGeoJSON(dataRef.current, BASEMAPS[baseMapRef.current].coord)
      );
    }
  }

  // 初始化地图（仅一次）
  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    (async () => {
      const maplibregl = await loadMaplibre();
      if (cancelled || !containerRef.current) return;
      libRef.current = maplibregl;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: basemapStyleFor(baseMapRef.current),
        center: [116.404, 39.915],
        zoom: 3,
      });

      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl(), "top-right");

      map.on("load", () => {
        if (!map || cancelled) return;
        const data = dataRef.current;
        if (!data) return;

        map.addSource("geojson-data", {
          type: "geojson",
          data: transformGeoJSON(data, BASEMAPS[baseMapRef.current].coord),
        });

        // 面图层（fill）—— 仅对 Polygon/MultiPolygon 生效
        map.addLayer({
          id: "geojson-fill",
          type: "fill",
          source: "geojson-data",
          paint: { "fill-color": "#4f46e5", "fill-opacity": 0.2 },
        });
        // 线图层（line）
        map.addLayer({
          id: "geojson-line",
          type: "line",
          source: "geojson-data",
          paint: { "line-color": "#4f46e5", "line-width": 2 },
        });
        // 点图层（circle）
        map.addLayer({
          id: "geojson-circle",
          type: "circle",
          source: "geojson-data",
          paint: {
            "circle-radius": 5,
            "circle-color": "#4f46e5",
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 1.5,
          },
        });

        fitToData(map);
      });
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 切换底图：只换瓦片 + 按坐标系重算数据，保留视图位置
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (firstStyleRef.current) {
      firstStyleRef.current = false;
      return;
    }
    const src = map.getSource("base");
    if (src && "setTiles" in src) {
      (src as RasterTileSource).setTiles(BASEMAPS[baseMap].tiles);
    }
    applyData(map);
  }, [baseMap]);

  // 数据更新
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !geojson) return;

    const update = () => {
      const src = map.getSource("geojson-data");
      if (src && "setData" in src) {
        (src as GeoJSONSource).setData(
          transformGeoJSON(geojson, BASEMAPS[baseMapRef.current].coord)
        );
        fitToData(map);
      }
    };

    if (map.loaded()) {
      update();
    } else {
      map.once("load", update);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geojson]);

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className={className ?? "h-80 w-full overflow-hidden rounded-lg border border-slate-200"}
      />
      <BasemapSwitcher value={baseMap} onChange={setBaseMap} />
    </div>
  );
}
