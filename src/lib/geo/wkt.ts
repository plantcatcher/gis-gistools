// WKT (Well-Known Text) 解析与序列化
// 支持 Point, MultiPoint, LineString, MultiLineString, Polygon, MultiPolygon, GeometryCollection
// 不依赖第三方库，纯手写解析器。

import type {
  FeatureCollection,
  Geometry,
  GeometryCollection,
} from "geojson";

/* ────────────────────── WKT → GeoJSON ────────────────────── */

/**
 * 将 WKT 字符串解析为 GeoJSON Geometry。
 * 失败时抛出 Error。
 */
export function wktToGeometry(wkt: string): Geometry {
  const s = wkt.trim().replace(/\s+/g, " ");
  const upper = s.toUpperCase();

  if (upper.startsWith("POINT")) {
    return parsePoint(s);
  }
  if (upper.startsWith("MULTIPOINT")) {
    return parseMultiPoint(s);
  }
  if (upper.startsWith("LINESTRING")) {
    return parseLineString(s);
  }
  if (upper.startsWith("MULTILINESTRING")) {
    return parseMultiLineString(s);
  }
  if (upper.startsWith("POLYGON")) {
    return parsePolygon(s);
  }
  if (upper.startsWith("MULTIPOLYGON")) {
    return parseMultiPolygon(s);
  }
  if (upper.startsWith("GEOMETRYCOLLECTION")) {
    return parseGeometryCollection(s);
  }
  throw new Error(`不支持的 WKT 类型: ${s.substring(0, 20)}...`);
}

/** WKT → GeoJSON FeatureCollection */
export function wktToFeatureCollection(wkt: string): FeatureCollection {
  const geom = wktToGeometry(wkt);
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: geom }],
  };
}

// 提取括号内内容: "POINT (1 2)" → "1 2"
function inner(s: string, typeName: string): string {
  const idx = s.indexOf("(");
  if (idx === -1) throw new Error(`${typeName} 缺少左括号`);
  const last = s.lastIndexOf(")");
  if (last === -1) throw new Error(`${typeName} 缺少右括号`);
  return s.substring(idx + 1, last).trim();
}

// "1 2" → [1, 2]
function parseCoord(token: string): number[] {
  const parts = token.trim().split(/\s+/);
  if (parts.length < 2) throw new Error(`坐标格式错误: "${token}"`);
  const lng = parseFloat(parts[0]);
  const lat = parseFloat(parts[1]);
  if (Number.isNaN(lng) || Number.isNaN(lat))
    throw new Error(`坐标值无效: "${token}"`);
  const coord: number[] = [lng, lat];
  if (parts[2] !== undefined) coord.push(parseFloat(parts[2])); // Z 值（可选）
  return coord;
}

// "1 2, 3 4, 5 6" → [[1,2],[3,4],[5,6]]
function parseCoordList(s: string): number[][] {
  return s.split(",").map((t) => parseCoord(t.trim()));
}

function parsePoint(s: string): Geometry {
  const content = inner(s, "POINT");
  // EMPTY 处理
  if (content.toUpperCase() === "EMPTY" || content === "")
    return { type: "Point", coordinates: [] };
  return { type: "Point", coordinates: parseCoord(content) };
}

function parseMultiPoint(s: string): Geometry {
  const content = inner(s, "MULTIPOINT");
  if (content.toUpperCase() === "EMPTY" || content === "")
    return { type: "MultiPoint", coordinates: [] };
  // 两种格式: "1 2, 3 4" 或 "(1 2), (3 4)"
  const cleaned = content.replace(/[()]/g, "");
  return { type: "MultiPoint", coordinates: parseCoordList(cleaned) };
}

function parseLineString(s: string): Geometry {
  const content = inner(s, "LINESTRING");
  if (content.toUpperCase() === "EMPTY" || content === "")
    return { type: "LineString", coordinates: [] };
  return { type: "LineString", coordinates: parseCoordList(content) };
}

function parseMultiLineString(s: string): Geometry {
  const content = inner(s, "MULTILINESTRING");
  if (content.toUpperCase() === "EMPTY" || content === "")
    return { type: "MultiLineString", coordinates: [] };
  // 按顶层括号分组: "(1 2, 3 4), (5 6, 7 8)"
  const lines = splitTopLevelParens(content);
  return {
    type: "MultiLineString",
    coordinates: lines.map((l) => parseCoordList(l)),
  };
}

function parsePolygon(s: string): Geometry {
  const content = inner(s, "POLYGON");
  if (content.toUpperCase() === "EMPTY" || content === "")
    return { type: "Polygon", coordinates: [] };
  const rings = splitTopLevelParens(content);
  return {
    type: "Polygon",
    coordinates: rings.map((r) => parseCoordList(r)),
  };
}

function parseMultiPolygon(s: string): Geometry {
  const content = inner(s, "MULTIPOLYGON");
  if (content.toUpperCase() === "EMPTY" || content === "")
    return { type: "MultiPolygon", coordinates: [] };
  // 顶层: "((1 2, 3 4, 5 6, 1 2)), ((7 8, 9 10, 11 12, 7 8))"
  const polys = splitTopLevelParens(content);
  return {
    type: "MultiPolygon",
    coordinates: polys.map((p) => {
      const rings = splitTopLevelParens(p);
      return rings.map((r) => parseCoordList(r));
    }),
  };
}

function parseGeometryCollection(s: string): GeometryCollection {
  const content = inner(s, "GEOMETRYCOLLECTION");
  if (content.toUpperCase() === "EMPTY" || content === "")
    return { type: "GeometryCollection", geometries: [] };

  const geometries: Geometry[] = [];
  // 递归提取每个子几何
  let remaining = content.trim();
  while (remaining.length > 0) {
    const parsed = extractFirstGeometry(remaining);
    geometries.push(parsed.geometry);
    remaining = parsed.rest.trim();
    if (remaining.startsWith(",")) remaining = remaining.substring(1).trim();
  }
  return { type: "GeometryCollection", geometries };
}

// 从字符串开头提取第一个完整的 WKT 几何，返回几何和剩余字符串
function extractFirstGeometry(s: string): { geometry: Geometry; rest: string } {
  const upper = s.toUpperCase();
  // 找到类型关键字
  const types = [
    "POINT",
    "MULTIPOINT",
    "LINESTRING",
    "MULTILINESTRING",
    "POLYGON",
    "MULTIPOLYGON",
    "GEOMETRYCOLLECTION",
  ];
  let matchedType = "";
  for (const t of types) {
    if (upper.startsWith(t)) {
      matchedType = t;
      break;
    }
  }
  if (!matchedType) throw new Error(`无法识别几何类型: ${s.substring(0, 20)}`);

  // 找到匹配的括号对
  let depth = 0;
  let start = -1;
  let end = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") {
      if (depth === 0) start = i;
      depth++;
    } else if (s[i] === ")") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (start === -1 || end === -1)
    throw new Error(`括号不匹配: ${s.substring(0, 30)}`);

  const wktPart = s.substring(0, end + 1);
  const rest = s.substring(end + 1);
  return { geometry: wktToGeometry(wktPart), rest };
}

// 将 "(a, b), (c, d)" 按顶层括号拆分为 ["a, b", "c, d"]
function splitTopLevelParens(s: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let current = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "(") {
      depth++;
      if (depth === 1) continue; // 跳过最外层括号
    } else if (ch === ")") {
      depth--;
      if (depth === 0) {
        result.push(current.trim());
        current = "";
        continue;
      }
    }
    if (depth > 0) current += ch;
  }
  // 处理没有括号的情况（如 MultiPoint "1 2, 3 4"）
  if (result.length === 0 && s.trim()) {
    return s.split(",").map((t) => t.trim());
  }
  return result;
}

/* ────────────────────── GeoJSON → WKT ────────────────────── */

/** 将 GeoJSON Geometry 序列化为 WKT 字符串 */
export function geometryToWkt(geom: Geometry): string {
  switch (geom.type) {
    case "Point":
      return `POINT ${fmtCoord(geom.coordinates as number[])}`;
    case "MultiPoint":
      return `MULTIPOINT ${fmtMultiCoord(geom.coordinates as number[][])}`;
    case "LineString":
      return `LINESTRING ${fmtCoordList(geom.coordinates as number[][])}`;
    case "MultiLineString":
      return `MULTILINESTRING ${fmtCoordListList(geom.coordinates as number[][][])}`;
    case "Polygon":
      return `POLYGON ${fmtCoordListList(geom.coordinates as number[][][])}`;
    case "MultiPolygon":
      return `MULTIPOLYGON ${fmtCoordListListList(geom.coordinates as number[][][][])}`;
    case "GeometryCollection":
      return `GEOMETRYCOLLECTION (${geom.geometries
        .map((g) => geometryToWkt(g))
        .join(", ")})`;
  }
}

/** 将 FeatureCollection 序列化为 WKT（取第一个 feature 的 geometry） */
export function featureCollectionToWkt(fc: FeatureCollection): string {
  if (fc.features.length === 0) throw new Error("FeatureCollection 为空");
  if (fc.features.length === 1)
    return geometryToWkt(fc.features[0].geometry);
  // 多个 feature 合并为 GeometryCollection
  const geometries = fc.features
    .filter((f) => f.geometry)
    .map((f) => f.geometry) as Geometry[];
  return geometryToWkt({ type: "GeometryCollection", geometries });
}

function fmtCoord(c: number[]): string {
  if (c.length === 2) return `(${c[0]} ${c[1]})`;
  return `(${c.join(" ")})`;
}

function fmtMultiCoord(coords: number[][]): string {
  return `(${coords.map(fmtCoord).join(", ")})`;
}

function fmtCoordList(coords: number[][]): string {
  return `(${coords.map(fmtCoord).join(", ")})`;
}

function fmtCoordListList(coords: number[][][]): string {
  return `(${coords.map(fmtCoordList).join(", ")})`;
}

function fmtCoordListListList(coords: number[][][][]): string {
  return `(${coords.map(fmtCoordListList).join(", ")})`;
}
