// GeoJSON 客户端工具函数（文件解析、校验、下载等）
import type { FeatureCollection, GeoJSON } from "geojson";

/**
 * 将任意 GeoJSON 对象归一化为 FeatureCollection。
 * 支持单个 Feature、Geometry、或已存在的 FeatureCollection。
 */
export function toFeatureCollection(input: GeoJSON): FeatureCollection {
  if (input.type === "FeatureCollection") {
    return input;
  }
  if (input.type === "Feature") {
    return { type: "FeatureCollection", features: [input] };
  }
  // 纯几何体
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: input }],
  };
}

/** 解析字符串为 GeoJSON FeatureCollection，失败返回 null */
export function parseGeoJSON(text: string): FeatureCollection | null {
  try {
    const obj = JSON.parse(text);
    if (!obj || typeof obj !== "object" || !("type" in obj)) return null;
    return toFeatureCollection(obj as GeoJSON);
  } catch {
    return null;
  }
}

/** 格式化 GeoJSON 为美观的 JSON 字符串 */
export function stringifyGeoJSON(fc: FeatureCollection): string {
  return JSON.stringify(fc, null, 2);
}

/** 触发浏览器下载文本文件 */
export function downloadText(
  content: string,
  filename: string,
  mimeType = "application/json"
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** 读取上传的文本文件 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("文件读取失败"));
    reader.readAsText(file);
  });
}

/** 读取上传文件为 ArrayBuffer */
export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(new Error("文件读取失败"));
    reader.readAsArrayBuffer(file);
  });
}

/** 统计 FeatureCollection 中的几何类型 */
export function geometryStats(fc: FeatureCollection): Record<string, number> {
  const stats: Record<string, number> = {};
  for (const f of fc.features) {
    const t = f.geometry?.type ?? "Unknown";
    stats[t] = (stats[t] ?? 0) + 1;
  }
  return stats;
}
