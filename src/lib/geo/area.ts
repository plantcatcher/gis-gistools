// 球面多边形面积计算
// 基于球面过剩角（Spherical Excess）方法，使用地球平均半径。
// 适用于由经纬度点序列围成的闭合多边形。

import type { LngLat } from "./distance";

const R = 6371008.8; // 地球平均半径（米）
const DEG = Math.PI / 180;

/**
 * 计算球面多边形面积（平方米）。
 * points 为多边形顶点（经纬度），首尾不必相同（会自动闭合）。
 * 至少需要 3 个点，否则返回 0。
 *
 * 算法：L'Huilier 定理计算球面三角过剩角之和。
 * 采用标准环积分法（适用于凸/非凸多边形）。
 */
export function sphericalArea(points: LngLat[]): number {
  const n = points.length;
  if (n < 3) return 0;

  // 转弧度
  const coords = points.map((p) => ({ lng: p.lng * DEG, lat: p.lat * DEG }));

  // 球面多边形面积 = R² * |Σ (λ_{i+1} - λ_i) * (2 + sinφ_i + sinφ_{i+1}) / 2|
  // 这是经典的球面梯形（shoelace）面积公式
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const p1 = coords[i];
    const p2 = coords[(i + 1) % n];
    sum += (p2.lng - p1.lng) * (2 + Math.sin(p1.lat) + Math.sin(p2.lat));
  }
  const area = Math.abs((sum * R * R) / 2);
  return area;
}

export type AreaUnit = "m2" | "km2" | "mu" | "ha" | "acre";

export const areaUnitFactors: Record<AreaUnit, number> = {
  m2: 1,
  km2: 1e-6,
  mu: 1 / 666.6667, // 亩 = 666.67 m²
  ha: 1e-4, // 公顷 = 10000 m²
  acre: 1 / 4046.8564224, // 英亩
};

export const areaUnitLabels: Record<AreaUnit, string> = {
  m2: "平方米",
  km2: "平方千米",
  mu: "亩",
  ha: "公顷",
  acre: "英亩",
};

export const areaUnitLabelsEn: Record<AreaUnit, string> = {
  m2: "m²",
  km2: "km²",
  mu: "mu",
  ha: "ha",
  acre: "acres",
};

export function formatArea(sqMeters: number, unit: AreaUnit, lang: "zh" | "en" = "zh"): string {
  const v = sqMeters * areaUnitFactors[unit];
  const digits =
    unit === "m2"
      ? v >= 1000
        ? 2
        : v >= 1
        ? 2
        : 4
      : v >= 100
      ? 2
      : v >= 1
      ? 4
      : 6;
  return `${v.toFixed(digits)} ${lang === "en" ? areaUnitLabelsEn[unit] : areaUnitLabels[unit]}`;
}
