// 坐标系转换核心算法
// 参考：国测局 GCJ-02 加密算法、百度 BD-09 偏移算法
// 仅适用于中国大陆及港澳地区；国外坐标无偏移，原样返回。

import type { FeatureCollection, Geometry } from "geojson";

export type CoordSystem = "WGS84" | "GCJ02" | "BD09";
export type LngLat = { lng: number; lat: number };
export type CoordResult = Record<CoordSystem, LngLat>;

const PI = Math.PI;
const A = 6378245.0; // 长半轴
const EE = 0.00669342162296594323; // 偏心率平方
const X_PI = (PI * 3000.0) / 180.0;

/** 是否在中国境外（境外无偏移） */
function outOfChina(lng: number, lat: number): boolean {
  return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271;
}

function transformLat(x: number, y: number): number {
  let ret =
    -100.0 +
    2.0 * x +
    3.0 * y +
    0.2 * y * y +
    0.1 * x * y +
    0.2 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(y * PI) + 40.0 * Math.sin((y / 3.0) * PI)) * 2.0) / 3.0;
  ret += ((160.0 * Math.sin((y / 12.0) * PI) + 320 * Math.sin((y * PI) / 30.0)) * 2.0) / 3.0;
  return ret;
}

function transformLng(x: number, y: number): number {
  let ret =
    300.0 +
    x +
    2.0 * y +
    0.1 * x * x +
    0.1 * x * y +
    0.1 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(x * PI) + 40.0 * Math.sin((x / 3.0) * PI)) * 2.0) / 3.0;
  ret += ((150.0 * Math.sin((x / 12.0) * PI) + 300.0 * Math.sin((x / 30.0) * PI)) * 2.0) / 3.0;
  return ret;
}

/** WGS84 -> GCJ02（火星坐标） */
export function wgs84ToGcj02(lng: number, lat: number): LngLat {
  if (outOfChina(lng, lat)) return { lng, lat };
  let dLat = transformLat(lng - 105.0, lat - 35.0);
  let dLng = transformLng(lng - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * PI;
  let magic = Math.sin(radLat);
  magic = 1 - EE * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((A * (1 - EE)) / (magic * sqrtMagic)) * PI);
  dLng = (dLng * 180.0) / ((A / sqrtMagic) * Math.cos(radLat) * PI);
  return { lng: lng + dLng, lat: lat + dLat };
}

/** GCJ02 -> WGS84（迭代反算，精度更高） */
export function gcj02ToWgs84(lng: number, lat: number): LngLat {
  if (outOfChina(lng, lat)) return { lng, lat };
  let wgsLng = lng;
  let wgsLat = lat;
  for (let i = 0; i < 10; i++) {
    const g = wgs84ToGcj02(wgsLng, wgsLat);
    const dLng = g.lng - lng;
    const dLat = g.lat - lat;
    if (Math.abs(dLng) < 1e-9 && Math.abs(dLat) < 1e-9) break;
    wgsLng -= dLng;
    wgsLat -= dLat;
  }
  return { lng: wgsLng, lat: wgsLat };
}

/** GCJ02 -> BD09（百度坐标） */
export function gcj02ToBd09(lng: number, lat: number): LngLat {
  const z = Math.sqrt(lng * lng + lat * lat) + 0.00002 * Math.sin(lat * X_PI);
  const theta = Math.atan2(lat, lng) + 0.000003 * Math.cos(lng * X_PI);
  return { lng: z * Math.cos(theta) + 0.0065, lat: z * Math.sin(theta) + 0.006 };
}

/** BD09 -> GCJ02 */
export function bd09ToGcj02(lng: number, lat: number): LngLat {
  const x = lng - 0.0065;
  const y = lat - 0.006;
  const z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * X_PI);
  const theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * X_PI);
  return { lng: z * Math.cos(theta), lat: z * Math.sin(theta) };
}

/** WGS84 -> BD09 */
export function wgs84ToBd09(lng: number, lat: number): LngLat {
  const g = wgs84ToGcj02(lng, lat);
  return gcj02ToBd09(g.lng, g.lat);
}

/** BD09 -> WGS84 */
export function bd09ToWgs84(lng: number, lat: number): LngLat {
  const g = bd09ToGcj02(lng, lat);
  return gcj02ToWgs84(g.lng, g.lat);
}

/** 将任意坐标系转换到 WGS84 */
function toWgs84(input: LngLat, from: CoordSystem): LngLat {
  switch (from) {
    case "WGS84":
      return input;
    case "GCJ02":
      return gcj02ToWgs84(input.lng, input.lat);
    case "BD09":
      return bd09ToWgs84(input.lng, input.lat);
  }
}

/**
 * 给定一个坐标与其所属坐标系，返回三种坐标系下的结果。
 * 以 WGS84 为中间桥梁，保证互转一致。
 */
export function convertAll(input: LngLat, from: CoordSystem): CoordResult {
  const wgs = toWgs84(input, from);
  const gcj = wgs84ToGcj02(wgs.lng, wgs.lat);
  const bd = gcj02ToBd09(gcj.lng, gcj.lat);
  return { WGS84: wgs, GCJ02: gcj, BD09: bd };
}

// ─────────────────────────────────────────────────────────────
// GeoJSON 坐标重投影（供底图切换时让矢量要素贴合底图瓦片）
// ─────────────────────────────────────────────────────────────

/** 递归转换坐标数组到目标坐标系（仅 GCJ02 时做 WGS84 -> GCJ02） */
function transformCoords(coords: unknown, toCoord: CoordSystem): unknown {
  if (
    Array.isArray(coords) &&
    coords.length >= 2 &&
    typeof coords[0] === "number" &&
    typeof coords[1] === "number"
  ) {
    if (toCoord === "GCJ02") {
      const g = wgs84ToGcj02(coords[0] as number, coords[1] as number);
      return [g.lng, g.lat];
    }
    return coords;
  }
  if (Array.isArray(coords)) return coords.map((c) => transformCoords(c, toCoord));
  return coords;
}

/** 递归转换单个几何的坐标（含 GeometryCollection 嵌套） */
function transformGeometry(g: Geometry, toCoord: CoordSystem): Geometry {
  if (g.type === "GeometryCollection") {
    return {
      type: "GeometryCollection",
      geometries: g.geometries.map((sg) => transformGeometry(sg, toCoord)),
    };
  }
  return { ...g, coordinates: transformCoords(g.coordinates, toCoord) as never };
}

/**
 * 将整份 FeatureCollection 的坐标重算到目标坐标系（仅 GCJ02 时做 WGS84->GCJ02）。
 * 用于底图切换后让矢量要素与底图瓦片对齐。fc 为 null/缺省时返回空集合。
 */
export function transformGeoJSON(
  fc: FeatureCollection | null,
  toCoord: CoordSystem
): FeatureCollection {
  if (!fc || toCoord === "WGS84")
    return fc ?? { type: "FeatureCollection", features: [] };
  return {
    type: "FeatureCollection",
    features: fc.features.map((f) => {
      const g = f.geometry;
      if (!g) return f;
      return { ...f, geometry: transformGeometry(g, toCoord) };
    }),
  };
}
