// 几何运算（基于 Turf.js）：质心 / 边界框 / 凸包 / 简化 / 合并 / 炸开
import type { FeatureCollection, Feature, Polygon, MultiPolygon } from "geojson";
import { centroid as turfCentroid } from "@turf/centroid";
import { convex as turfConvex } from "@turf/convex";
import { simplify as turfSimplify } from "@turf/simplify";
import { union as turfUnion } from "@turf/union";
import { explode as turfExplode } from "@turf/explode";
import { bbox as turfBbox } from "@turf/bbox";

export type GeometryOp = "centroid" | "bbox" | "convex" | "simplify" | "merge" | "explode";

export const OP_LABELS: Record<GeometryOp, string> = {
  centroid: "质心 (Centroid)",
  bbox: "边界框 (Bounding Box)",
  convex: "凸包 (Convex Hull)",
  simplify: "简化 (Douglas-Peucker)",
  merge: "合并 (Union)",
  explode: "炸开 (按顶点拆分)",
};

function wrap(f: Feature | FeatureCollection): FeatureCollection {
  if (f.type === "FeatureCollection") return f;
  return { type: "FeatureCollection", features: [f] };
}

/** 质心 */
export function opCentroid(fc: FeatureCollection): FeatureCollection {
  return wrap(turfCentroid(fc));
}

/** 边界框（构造矩形多边形） */
export function opBbox(fc: FeatureCollection): FeatureCollection {
  const b = turfBbox(fc); // [minX, minY, maxX, maxY]
  const poly: Feature<Polygon> = {
    type: "Feature",
    properties: { type: "bbox" },
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [b[0], b[1]],
          [b[2], b[1]],
          [b[2], b[3]],
          [b[0], b[3]],
          [b[0], b[1]],
        ],
      ],
    },
  };
  return { type: "FeatureCollection", features: [poly] };
}

/** 凸包 */
export function opConvex(fc: FeatureCollection): FeatureCollection {
  const hull = turfConvex(fc as unknown as FeatureCollection<Polygon | MultiPolygon>);
  if (!hull) throw new Error("无法计算凸包（可能点共线或不足 3 个）");
  return wrap(hull);
}

/** 简化（Douglas-Peucker，单位：度） */
export function opSimplify(fc: FeatureCollection, tolerance: number): FeatureCollection {
  return turfSimplify(fc, { tolerance, highQuality: false });
}

/** 合并（所有要素并集） */
export function opMerge(fc: FeatureCollection): FeatureCollection {
  const merged = turfUnion(fc as unknown as FeatureCollection<Polygon | MultiPolygon>);
  if (!merged) throw new Error("合并失败（要素之间可能不相交）");
  return wrap(merged);
}

/** 炸开（每个顶点生成一个点要素） */
export function opExplode(fc: FeatureCollection): FeatureCollection {
  return turfExplode(fc);
}

/** 统一入口 */
export function runGeometryOp(
  op: GeometryOp,
  fc: FeatureCollection,
  tolerance: number
): FeatureCollection {
  switch (op) {
    case "centroid":
      return opCentroid(fc);
    case "bbox":
      return opBbox(fc);
    case "convex":
      return opConvex(fc);
    case "simplify":
      return opSimplify(fc, tolerance);
    case "merge":
      return opMerge(fc);
    case "explode":
      return opExplode(fc);
  }
}
