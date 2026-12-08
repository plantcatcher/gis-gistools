// 纯浏览器端 Shapefile 写入器：GeoJSON → .shp/.shx/.dbf/.prj，打包为 zip。
// 自研原因：shp-write 依赖的 dbf 库按 latin1 单字节写入字符串，
// 中文属性必然乱码。此实现统一使用 UTF-8 编码（.cpg 文件声明），
// QGIS 3.x / ArcGIS Pro 均能正确读取中文属性。
//
// 支持类型：Point / LineString / Polygon（含 Multi*，自动拆分或合并为 shp 多部件结构）。
// 输出按几何类型分组：point.shp / line.shp / polygon.shp。

import type { Feature, FeatureCollection, Geometry, Position } from "geojson";

// ─────────────────────────────────────────────────────────────
// 类型归一：把 GeoJSON 要素拆分为点/线/面三组 shp 记录
// ─────────────────────────────────────────────────────────────

/** 一条线要素的部件（shp 中 MultiLineString = 单记录多 part） */
type LineParts = Position[][];
/** 一个面要素的环（外环 + 内环） */
type PolyRings = Position[][];

type ShpRecord<T> = {
  parts: T;
  properties: Record<string, unknown>;
};

export type SplitFeatures = {
  /** 每条点记录的 parts 为 [[x,y]]（单部件，便于统一处理） */
  points: ShpRecord<Position[][]>[];
  lines: ShpRecord<LineParts>[];
  polygons: ShpRecord<PolyRings>[];
  /** 无法转换而被丢弃的要素数（GeometryCollection、空几何） */
  dropped: number;
};

/**
 * 拆分 FeatureCollection 为点/线/面三组。
 * - MultiPoint：拆成多条单点记录（shp 的 MultiPoint 类型较少被 GIS 软件友好支持，拆分更通用）
 *   注：实际实现为每个 MultiPoint 保留为单条记录的多点，与 Shapefile POINT 类型冲突，
 *   因此 MultiPoint 拆分为多条 POINT 记录，属性复制。
 * - MultiLineString / MultiPolygon：保留为单条记录的多部件（shp 原生支持 parts）。
 * - GeometryCollection：递归展开其中的点/线/面。
 */
export function splitForShp(fc: FeatureCollection): SplitFeatures {
  const out: SplitFeatures = { points: [], lines: [], polygons: [], dropped: 0 };

  const handle = (geom: Geometry | null, props: Record<string, unknown>) => {
    if (!geom) {
      out.dropped++;
      return;
    }
    switch (geom.type) {
      case "Point":
        out.points.push({ parts: [[geom.coordinates]], properties: props });
        break;
      case "MultiPoint":
        for (const pt of geom.coordinates) {
          out.points.push({ parts: [[pt]], properties: props });
        }
        break;
      case "LineString":
        out.lines.push({ parts: [geom.coordinates], properties: props });
        break;
      case "MultiLineString":
        out.lines.push({ parts: geom.coordinates, properties: props });
        break;
      case "Polygon":
        out.polygons.push({ parts: geom.coordinates, properties: props });
        break;
      case "MultiPolygon":
        // 多个多边形合并为单条记录的所有环（shp 通过 part 区分，内环跟随外环）
        out.polygons.push({
          parts: geom.coordinates.flat(),
          properties: props,
        });
        break;
      case "GeometryCollection":
        for (const g of geom.geometries) handle(g, props);
        break;
      default:
        out.dropped++;
    }
  };

  for (const f of fc.features) {
    handle(f.geometry, (f.properties ?? {}) as Record<string, unknown>);
  }
  return out;
}

// ─────────────────────────────────────────────────────────────
// SHP / SHX 二进制写入
// ─────────────────────────────────────────────────────────────

const SHP_TYPE = { NULL: 0, POINT: 1, POLYLINE: 3, POLYGON: 5 } as const;

function writeShpHeader(
  view: DataView,
  fileLength16: number, // 文件总长，16-bit 字单位
  shpType: number,
  bbox: [number, number, number, number]
) {
  view.setInt32(0, 9994, false); // 文件码，大端
  // 5 个未用 int32 保持 0
  view.setInt32(24, fileLength16, false); // 文件长度（16 位字），大端
  view.setInt32(28, 1000, true); // 版本，小端
  view.setInt32(32, shpType, true); // 几何类型，小端
  view.setFloat64(36, bbox[0], true); // Xmin
  view.setFloat64(44, bbox[1], true); // Ymin
  view.setFloat64(52, bbox[2], true); // Xmax
  view.setFloat64(60, bbox[3], true); // Ymax
  // Z/M 范围保持 0
}

/** 计算一组部件的 bbox 与总点数 */
function partsStats(parts: Position[][]): {
  bbox: [number, number, number, number];
  numPoints: number;
} {
  let xmin = Infinity,
    ymin = Infinity,
    xmax = -Infinity,
    ymax = -Infinity,
    numPoints = 0;
  for (const part of parts) {
    for (const [x, y] of part) {
      if (x < xmin) xmin = x;
      if (y < ymin) ymin = y;
      if (x > xmax) xmax = x;
      if (y > ymax) ymax = y;
      numPoints++;
    }
  }
  if (!numPoints) {
    xmin = ymin = xmax = ymax = 0;
  }
  return { bbox: [xmin, ymin, xmax, ymax], numPoints };
}

/**
 * 生成一组记录的 .shp 与 .shx 内容。
 * 返回 ArrayBuffer 对。
 */
function writeShpShx(
  shpType: number,
  records: { parts: Position[][] }[]
): { shp: ArrayBuffer; shx: ArrayBuffer } {
  // 先计算每条记录的字节长度，以分配 buffer
  // POINT 记录内容：4(类型) + 16(XY) = 20 字节
  // POLYLINE/POLYGON 记录内容：4 + 32(bbox) + 4(numParts) + 4(numPoints)
  //   + 4*numParts(parts 索引) + 16*numPoints = 44 + 4*numParts + 16*numPoints
  const recContentLen = (parts: Position[][]): number => {
    if (shpType === SHP_TYPE.POINT) return 20;
    let numPoints = 0;
    for (const p of parts) numPoints += p.length;
    return 44 + 4 * parts.length + 16 * numPoints;
  };

  let shpLen = 100; // 主文件头 100 字节
  for (const r of records) shpLen += 8 + recContentLen(r.parts); // 8 = 记录头(编号+长度)
  const shxLen = 100 + records.length * 8;

  const shpBuf = new ArrayBuffer(shpLen);
  const shxBuf = new ArrayBuffer(shxLen);
  const shpView = new DataView(shpBuf);
  const shxView = new DataView(shxBuf);

  // 全局 bbox
  let gxmin = Infinity,
    gymin = Infinity,
    gxmax = -Infinity,
    gymax = -Infinity;
  for (const r of records) {
    const { bbox } = partsStats(r.parts);
    if (bbox[0] < gxmin) gxmin = bbox[0];
    if (bbox[1] < gymin) gymin = bbox[1];
    if (bbox[2] > gxmax) gxmax = bbox[2];
    if (bbox[3] > gymax) gymax = bbox[3];
  }
  if (!records.length) {
    gxmin = gymin = gxmax = gymax = 0;
  }
  const globalBbox: [number, number, number, number] = [gxmin, gymin, gxmax, gymax];

  writeShpHeader(shpView, shpLen / 2, shpType, globalBbox);
  writeShpHeader(shxView, shxLen / 2, shpType, globalBbox);

  let shpOffset = 100;
  let shxOffset = 100;

  records.forEach((rec, idx) => {
    const contentLen = recContentLen(rec.parts);
    // SHX 索引项：记录偏移 + 内容长度（16 位字）
    shxView.setInt32(shxOffset, shpOffset / 2, false);
    shxView.setInt32(shxOffset + 4, contentLen / 2, false);
    shxOffset += 8;

    // SHP 记录头：记录号(从 1) + 内容长度（16 位字），均大端
    shpView.setInt32(shpOffset, idx + 1, false);
    shpView.setInt32(shpOffset + 4, contentLen / 2, false);
    let off = shpOffset + 8;

    if (shpType === SHP_TYPE.POINT) {
      shpView.setInt32(off, SHP_TYPE.POINT, true);
      const [x, y] = rec.parts[0]?.[0] ?? [0, 0];
      shpView.setFloat64(off + 4, x, true);
      shpView.setFloat64(off + 12, y, true);
    } else {
      const { bbox, numPoints } = partsStats(rec.parts);
      shpView.setInt32(off, shpType, true);
      shpView.setFloat64(off + 4, bbox[0], true);
      shpView.setFloat64(off + 12, bbox[1], true);
      shpView.setFloat64(off + 20, bbox[2], true);
      shpView.setFloat64(off + 28, bbox[3], true);
      shpView.setInt32(off + 36, rec.parts.length, true);
      shpView.setInt32(off + 40, numPoints, true);
      off += 44;
      // parts 索引数组
      let start = 0;
      for (const part of rec.parts) {
        shpView.setInt32(off, start, true);
        start += part.length;
        off += 4;
      }
      // 点数组
      for (const part of rec.parts) {
        for (const [x, y] of part) {
          shpView.setFloat64(off, x, true);
          shpView.setFloat64(off + 8, y, true);
          off += 16;
        }
      }
    }

    shpOffset += 8 + contentLen;
  });

  return { shp: shpBuf, shx: shxBuf };
}

// ─────────────────────────────────────────────────────────────
// DBF 写入（UTF-8 编码）
// ─────────────────────────────────────────────────────────────

type DbfField = {
  /** 截断到 10 字节内的 ASCII 安全字段名 */
  name: string;
  type: "C" | "N" | "L";
  /** 字段字节长度（C 为字节数，N 为字符宽度） */
  size: number;
  /** 数值小数位数 */
  decimals: number;
  /** 该字段在原始属性中的键名 */
  key: string;
};

/**
 * 从属性列表推断 DBF 字段。
 * - 字段名：仅保留 [A-Za-z0-9_]，截断 10 字符，冲突时追加数字后缀；
 *   中文等非 ASCII 字段名转为 f0/f1…（dbf 字段名无法安全存中文）。
 * - 类型：全为数字 → N(18,6)；全为布尔 → L；其余 → C。
 * - C 字段长度：按所有值的 UTF-8 字节长度取 max（上限 254）。
 */
function inferDbfFields(rows: Record<string, unknown>[]): DbfField[] {
  const keys: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    for (const k of Object.keys(row)) {
      if (!seen.has(k)) {
        seen.add(k);
        keys.push(k);
      }
    }
  }

  const usedNames = new Set<string>();
  return keys.map((key, idx) => {
    // 字段名清洗
    let base = key.replace(/[^A-Za-z0-9_]/g, "");
    if (!base || /^[0-9]/.test(base)) base = "";
    if (!base) base = `f${idx}`;
    base = base.slice(0, 10);
    let name = base;
    let suffix = 1;
    while (usedNames.has(name.toLowerCase())) {
      const tail = String(suffix++);
      name = (base.slice(0, 10 - tail.length) + tail).slice(0, 10);
    }
    usedNames.add(name.toLowerCase());

    // 类型推断
    let allNumber = true;
    let allBool = true;
    let maxBytes = 1;
    let sawValue = false;
    for (const row of rows) {
      const v = row[key];
      if (v === null || v === undefined) continue;
      sawValue = true;
      if (typeof v !== "number" || !Number.isFinite(v)) allNumber = false;
      if (typeof v !== "boolean") allBool = false;
      const str =
        typeof v === "object" ? JSON.stringify(v) : String(v as string | number | boolean);
      const bytes = new TextEncoder().encode(str).length;
      if (bytes > maxBytes) maxBytes = bytes;
    }

    let type: DbfField["type"];
    let size: number;
    let decimals = 0;
    if (sawValue && allNumber) {
      type = "N";
      size = 18;
      decimals = 6;
    } else if (sawValue && allBool) {
      type = "L";
      size = 1;
    } else {
      type = "C";
      size = Math.min(254, Math.max(1, maxBytes));
    }
    return { name, type, size, decimals, key };
  });
}

function writeDbf(rows: Record<string, unknown>[], fields: DbfField[]): ArrayBuffer {
  const encoder = new TextEncoder();
  const headerLen = 32 + fields.length * 32 + 1;
  const recLen = 1 + fields.reduce((sum, f) => sum + f.size, 0);
  const buf = new ArrayBuffer(headerLen + recLen * rows.length + 1);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // 版本 0x03（dBase III），LDID 字节 0x57 表示 ANSI——但 UTF-8 实际靠 .cpg 文件声明
  view.setUint8(0, 0x03);
  const now = new Date();
  view.setUint8(1, now.getFullYear() - 1900);
  view.setUint8(2, now.getMonth() + 1); // JS month 从 0 起，dbf 从 1 起
  view.setUint8(3, now.getDate());
  view.setUint32(4, rows.length, true);
  view.setUint16(8, headerLen, true);
  view.setUint16(10, recLen, true);
  view.setUint8(29, 0x57); // LDID: ANSI（配合 cpg 的 UTF-8 声明使用）

  // 字段描述
  fields.forEach((f, i) => {
    const base = 32 + i * 32;
    const nameBytes = encoder.encode(f.name);
    bytes.set(nameBytes.slice(0, 10), base);
    view.setUint8(base + 11, f.type.charCodeAt(0));
    view.setUint8(base + 16, f.size);
    view.setUint8(base + 17, f.decimals);
  });
  view.setUint8(32 + fields.length * 32, 0x0d); // 头终止符

  // 记录
  let offset = headerLen;
  for (const row of rows) {
    view.setUint8(offset, 0x20); // 未删除标记
    offset++;
    for (const f of fields) {
      const v = row[f.key];
      if (f.type === "L") {
        view.setUint8(offset, v ? 0x54 : 0x46); // T / F
        offset += 1;
        continue;
      }
      let str = "";
      if (v === null || v === undefined) {
        str = "";
      } else if (f.type === "N" && typeof v === "number") {
        str = String(Math.round(v * 1e6) / 1e6);
      } else if (typeof v === "object") {
        str = JSON.stringify(v);
      } else {
        str = String(v as string | number | boolean);
      }
      const fieldBytes = encoder.encode(str).slice(0, f.size);
      // C 类型右补空格，N 类型左补空格
      if (f.type === "N") {
        const pad = f.size - fieldBytes.length;
        for (let i = 0; i < pad; i++) view.setUint8(offset + i, 0x20);
        bytes.set(fieldBytes, offset + pad);
      } else {
        bytes.set(fieldBytes, offset);
        for (let i = fieldBytes.length; i < f.size; i++) {
          view.setUint8(offset + i, 0x20);
        }
      }
      offset += f.size;
    }
  }
  view.setUint8(offset, 0x1a); // EOF
  return buf;
}

// ─────────────────────────────────────────────────────────────
// PRJ（WGS84 经纬度 WKT1）
// ─────────────────────────────────────────────────────────────

const PRJ_WGS84 =
  'GEOGCS["GCS_WGS_1984",DATUM["D_WGS_1984",SPHEROID["WGS_1984",6378137.0,298.257223563]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]]';

// ─────────────────────────────────────────────────────────────
// 顶层入口：GeoJSON → zip Blob
// ─────────────────────────────────────────────────────────────

export type ShpZipResult = {
  blob: Blob;
  /** 实际写入的图层及要素数 */
  layers: { name: string; count: number }[];
  dropped: number;
};

/**
 * 把 FeatureCollection 转换为 Shapefile zip（浏览器端）。
 * 依赖 jszip v3（动态 import 以控制包体）。
 */
export async function geojsonToShpZip(
  fc: FeatureCollection,
  baseName = "shapefile"
): Promise<ShpZipResult> {
  const JSZip = (await import("jszip")).default;
  const split = splitForShp(fc);

  const zip = new JSZip();
  const layers: { name: string; count: number }[] = [];

  const writeLayer = (
    layerName: string,
    shpType: number,
    records: { parts: Position[][]; properties: Record<string, unknown> }[]
  ) => {
    if (!records.length) return;
    const { shp, shx } = writeShpShx(shpType, records);
    const propsList = records.map((r) => r.properties);
    const fields = inferDbfFields(propsList);
    const dbf = writeDbf(propsList, fields);
    zip.file(`${layerName}.shp`, shp);
    zip.file(`${layerName}.shx`, shx);
    zip.file(`${layerName}.dbf`, dbf);
    zip.file(`${layerName}.prj`, PRJ_WGS84);
    zip.file(`${layerName}.cpg`, "UTF-8");
    layers.push({ name: layerName, count: records.length });
  };

  writeLayer("point", SHP_TYPE.POINT, split.points);
  writeLayer("line", SHP_TYPE.POLYLINE, split.lines);
  writeLayer("polygon", SHP_TYPE.POLYGON, split.polygons);

  const blob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    mimeType: "application/zip",
  });

  void baseName; // zip 文件名由调用方决定
  return { blob, layers, dropped: split.dropped };
}

/** 触发浏览器下载 Blob */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
