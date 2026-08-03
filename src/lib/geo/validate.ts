// GeoJSON 结构深度校验（类型 / 坐标 / 多边形环闭合 / 数值范围）
import type { FeatureCollection, GeoJSON, Geometry, Position } from "geojson";
import { toFeatureCollection } from "./geojson-utils";

export type ValidationResult = {
  valid: boolean;
  errors: string[];
  warnings: string[];
  featureCount: number;
};

function isFiniteNumber(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n);
}

function checkPosition(p: unknown, path: string, errors: string[]): p is Position {
  if (!Array.isArray(p) || p.length < 2) {
    errors.push(`${path}: 坐标必须是至少包含 [经度, 纬度] 的数组`);
    return false;
  }
  if (!isFiniteNumber(p[0]) || !isFiniteNumber(p[1])) {
    errors.push(`${path}: 经/纬度必须是有限数字`);
    return false;
  }
  if (p[0] < -180 || p[0] > 180) {
    errors.push(`${path}: 经度 ${p[0]} 超出 [-180, 180] 范围`);
  }
  if (p[1] < -90 || p[1] > 90) {
    errors.push(`${path}: 纬度 ${p[1]} 超出 [-90, 90] 范围`);
  }
  return true;
}

function checkRing(ring: unknown, path: string, errors: string[], warnings: string[]): void {
  if (!Array.isArray(ring)) {
    errors.push(`${path}: 环必须是坐标数组`);
    return;
  }
  if (ring.length < 4) {
    errors.push(`${path}: 多边形环至少需要 4 个点（首尾闭合）`);
  }
  let ok = true;
  for (const c of ring) {
    if (!checkPosition(c, path, errors)) ok = false;
    if (!ok) break;
  }
  const first = ring[0] as Position;
  const last = ring[ring.length - 1] as Position;
  if (
    ring.length >= 4 &&
    (first[0] !== last[0] || first[1] !== last[1])
  ) {
    warnings.push(`${path}: 多边形外环未闭合（首尾坐标不一致），导出时建议闭合`);
  }
}

function checkGeometry(geom: Geometry, path: string, errors: string[], warnings: string[]): void {
  switch (geom.type) {
    case "Point":
      checkPosition(geom.coordinates, `${path}.coordinates`, errors);
      break;
    case "MultiPoint":
    case "LineString":
      if (!Array.isArray(geom.coordinates) || geom.coordinates.length < (geom.type === "LineString" ? 2 : 1)) {
        errors.push(`${path}: ${geom.type} 至少需要 ${geom.type === "LineString" ? 2 : 1} 个点`);
      }
      (geom.coordinates as unknown[]).forEach((c, i) =>
        checkPosition(c, `${path}.coordinates[${i}]`, errors)
      );
      break;
    case "MultiLineString":
      (geom.coordinates as unknown[]).forEach((line, i) => {
        if (!Array.isArray(line) || line.length < 2)
          errors.push(`${path}.coordinates[${i}]: LineString 至少需要 2 个点`);
        (line as unknown[]).forEach((c, j) =>
          checkPosition(c, `${path}.coordinates[${i}][${j}]`, errors)
        );
      });
      break;
    case "Polygon":
      (geom.coordinates as unknown[]).forEach((ring, i) =>
        checkRing(ring, `${path}.coordinates[${i}]`, errors, warnings)
      );
      break;
    case "MultiPolygon":
      (geom.coordinates as unknown[]).forEach((poly, i) => {
        if (!Array.isArray(poly)) errors.push(`${path}.coordinates[${i}]: 多边形必须是环数组`);
        (poly as unknown[]).forEach((ring, j) =>
          checkRing(ring, `${path}.coordinates[${i}][${j}]`, errors, warnings)
        );
      });
      break;
    case "GeometryCollection":
      geom.geometries.forEach((g, i) => checkGeometry(g, `${path}.geometries[${i}]`, errors, warnings));
      break;
    default:
      errors.push(`${path}: 未知的几何类型 "${(geom as Geometry).type}"`);
  }
}

/** 校验任意 GeoJSON 对象，返回结构化结果 */
export function validateGeoJSON(input: GeoJSON): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (input.type === "FeatureCollection") {
    if (!Array.isArray((input as FeatureCollection).features)) {
      errors.push("FeatureCollection.features 必须是数组");
    }
    let count = 0;
    (input as FeatureCollection).features.forEach((f, i) => {
      if (f.type !== "Feature") errors.push(`features[${i}].type 必须是 "Feature"`);
      if (f.geometry == null) {
        warnings.push(`features[${i}]: geometry 为空`);
      } else {
        checkGeometry(f.geometry, `features[${i}].geometry`, errors, warnings);
      }
      if (f.properties != null && typeof f.properties !== "object") {
        errors.push(`features[${i}].properties 必须是对象或 null`);
      }
      count++;
    });
    return { valid: errors.length === 0, errors, warnings, featureCount: count };
  }

  if (input.type === "Feature") {
    if (input.geometry) checkGeometry(input.geometry, "geometry", errors, warnings);
    return { valid: errors.length === 0, errors, warnings, featureCount: 1 };
  }

  checkGeometry(input as Geometry, "", errors, warnings);
  return { valid: errors.length === 0, errors, warnings, featureCount: 1 };
}

/** 便捷函数：直接校验字符串 */
export function validateGeoJSONString(text: string): ValidationResult | { parseError: string } {
  let obj: GeoJSON;
  try {
    obj = JSON.parse(text);
  } catch (e) {
    return { parseError: `JSON 解析失败：${(e as Error).message}` };
  }
  if (!obj || typeof obj !== "object" || !("type" in obj)) {
    return { parseError: "缺少 type 字段，不是合法的 GeoJSON" };
  }
  return validateGeoJSON(obj);
}

export { toFeatureCollection };
