// UTM (Universal Transverse Mercator) 投影互转
// 基于 WGS84 椭球，采用 Snyder 标准公式（USGS Map Projections - A Working Manual）。
// 精度：亚米级，满足常规 GIS 应用需求。

import type { LngLat } from "./distance";

// WGS84 椭球参数
const A = 6378137.0; // 长半轴
const F = 1 / 298.257223563; // 扁率
const E2 = F * (2 - F); // 第一偏心率平方 e²
const EP2 = E2 / (1 - E2); // 第二偏心率平方 e'² = e²/(1-e²)
const K0 = 0.9996; // UTM 比例因子
const E0 = 500000; // 东移常数
const FN_NORTH = 0; // 北半球北移常数
const FN_SOUTH = 10000000; // 南半球北移常数

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

/** 根据 UTM 带号计算中央经线（度） */
export function utmCentralMeridian(zone: number): number {
  return (zone - 1) * 6 - 180 + 3;
}

/** 根据经度计算 UTM 带号 */
export function utmZoneFromLng(lng: number): number {
  return Math.floor((lng + 180) / 6) + 1;
}

/**
 * 子午弧长 M：从赤道到纬度 φ 的子午线弧长（米）
 */
function meridianArc(phi: number): number {
  const e4 = E2 * E2;
  const e6 = e4 * E2;
  return (
    A *
    ((1 - E2 / 4 - (3 * e4) / 64 - (5 * e6) / 256) * phi -
      ((3 * E2) / 8 + (3 * e4) / 32 + (45 * e6) / 1024) * Math.sin(2 * phi) +
      ((15 * e4) / 256 + (45 * e6) / 1024) * Math.sin(4 * phi) -
      ((35 * e6) / 3072) * Math.sin(6 * phi))
  );
}

export type UTMCoord = {
  zone: number;
  hemisphere: "N" | "S";
  easting: number;
  northing: number;
};

export type UTMResult = UTMCoord & {
  centralMeridian: number;
};

/**
 * WGS84 经纬度 → UTM 坐标（Snyder 正向公式）
 * @param lng 经度（度）
 * @param lat 纬度（度），有效范围 -80 ~ 84
 */
export function wgs84ToUtm(lng: number, lat: number): UTMResult {
  const zone = utmZoneFromLng(lng);
  const lam = lng * DEG;
  const phi = lat * DEG;
  const lon0 = utmCentralMeridian(zone) * DEG;

  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const tanPhi = Math.tan(phi);

  const N = A / Math.sqrt(1 - E2 * sinPhi * sinPhi);
  const T = tanPhi * tanPhi;
  const C = EP2 * cosPhi * cosPhi;
  const Aarc = (lam - lon0) * cosPhi;
  const M = meridianArc(phi);

  const easting =
    E0 +
    K0 *
      N *
      (Aarc +
        ((1 - T + C) * Aarc ** 3) / 6 +
        ((5 - 18 * T + T * T + 72 * C - 58 * EP2) * Aarc ** 5) / 120);

  const northingBase =
    K0 *
    (M +
      N *
        tanPhi *
        ((Aarc * Aarc) / 2 +
          ((5 - T + 9 * C + 4 * C * C) * Aarc ** 4) / 24 +
          ((61 - 58 * T + T * T + 600 * C - 330 * EP2) * Aarc ** 6) / 720));

  const northing = (lat >= 0 ? FN_NORTH : FN_SOUTH) + northingBase;

  return {
    zone,
    hemisphere: lat >= 0 ? "N" : "S",
    easting,
    northing,
    centralMeridian: utmCentralMeridian(zone),
  };
}

/**
 * UTM → WGS84 经纬度（Snyder 逆向公式）
 */
export function utmToWgs84(
  zone: number,
  hemisphere: "N" | "S",
  easting: number,
  northing: number
): LngLat {
  const lon0 = utmCentralMeridian(zone) * DEG;
  const x = easting - E0;
  const y = northing - (hemisphere === "N" ? FN_NORTH : FN_SOUTH);

  const M = y / K0;
  const e4 = E2 * E2;
  const e6 = e4 * E2;

  // 足底纬度 μ
  const mu =
    M /
    (A * (1 - E2 / 4 - (3 * e4) / 64 - (5 * e6) / 256));

  const e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
  const e1_2 = e1 * e1;
  const e1_3 = e1_2 * e1;
  const e1_4 = e1_3 * e1;

  const phi1 =
    mu +
    ((3 * e1) / 2 - (27 * e1_3) / 32) * Math.sin(2 * mu) +
    ((21 * e1_2) / 16 - (55 * e1_4) / 32) * Math.sin(4 * mu) +
    ((151 * e1_3) / 96) * Math.sin(6 * mu) +
    ((1097 * e1_4) / 512) * Math.sin(8 * mu);

  const sinPhi1 = Math.sin(phi1);
  const cosPhi1 = Math.cos(phi1);
  const tanPhi1 = Math.tan(phi1);

  const T1 = tanPhi1 * tanPhi1;
  const C1 = EP2 * cosPhi1 * cosPhi1;
  const N1 = A / Math.sqrt(1 - E2 * sinPhi1 * sinPhi1);
  const D = x / (N1 * K0);

  const D2 = D * D;
  const D3 = D2 * D;
  const D4 = D3 * D;
  const D5 = D4 * D;
  const D6 = D5 * D;

  const lat =
    phi1 -
    (N1 * tanPhi1 / (A * (1 - E2) / Math.pow(1 - E2 * sinPhi1 * sinPhi1, 1.5))) *
      (D2 / 2 -
        ((5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * EP2) * D4) / 24 +
        ((61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * EP2 - 3 * C1 * C1) *
          D6) /
          720);

  const lng =
    lon0 +
    (D -
      ((1 + 2 * T1 + C1) * D3) / 6 +
      ((5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * EP2 + 24 * T1 * T1) * D5) /
        120) /
      cosPhi1;

  return { lng: lng * RAD, lat: lat * RAD };
}

/** 格式化 UTM 坐标为字符串，如 "50N 500000 4400000" */
export function formatUtm(u: UTMCoord): string {
  return `${u.zone}${u.hemisphere} ${u.easting.toFixed(0)} ${u.northing.toFixed(0)}`;
}
