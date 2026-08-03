"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { FeatureCollection } from "geojson";
import { baseMapStyle } from "@/lib/basemap";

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

  const walk = (geom: FeatureCollection["features"][number]["geometry"]) => {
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
      deep(geom.coordinates);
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

  // 保持最新数据引用
  dataRef.current = geojson;

  // 初始化地图（仅一次）
  useEffect(() => {
    if (!containerRef.current) return;

    let cancelled = false;

    (async () => {
      const maplibregl = await import("maplibre-gl");
      if (cancelled || !containerRef.current) return;
      libRef.current = maplibregl;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: baseMapStyle(),
        center: [116.404, 39.915],
        zoom: 3,
      });

      mapRef.current = map;
      map.addControl(new maplibregl.NavigationControl(), "top-right");

      map.on("load", () => {
        if (!map) return;
        const data = dataRef.current;
        if (!data) return;

        map.addSource("geojson-data", {
          type: "geojson",
          data,
        });

        // 面图层（fill）—— 仅对 Polygon/MultiPolygon 生效
        map.addLayer({
          id: "geojson-fill",
          type: "fill",
          source: "geojson-data",
          paint: {
            "fill-color": "#4f46e5",
            "fill-opacity": 0.2,
          },
        });

        // 线图层（line）—— 仅对 LineString/MultiLineString/Polygon 边界生效
        map.addLayer({
          id: "geojson-line",
          type: "line",
          source: "geojson-data",
          paint: {
            "line-color": "#4f46e5",
            "line-width": 2,
          },
        });

        // 点图层（circle）—— 仅对 Point/MultiPoint 生效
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

  /** 适配地图视图到数据范围 */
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

  // 数据更新
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !geojson) return;

    const update = () => {
      const src = map.getSource("geojson-data");
      if (src && "setData" in src) {
        (src as import("maplibre-gl").GeoJSONSource).setData(geojson);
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
    <div
      ref={containerRef}
      className={className ?? "h-80 w-full overflow-hidden rounded-lg border border-slate-200"}
    />
  );
}
