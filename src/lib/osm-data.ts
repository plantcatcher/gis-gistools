// OpenStreetMap 分类数据下载：类别定义、Overpass 查询构建与多镜像 failover。
// 架构说明：站点为纯静态导出，OSM 数据不落地托管 —— 用户浏览器直接请求
// 公共 Overpass API（配额按用户自身 IP 计），结果在浏览器端转换为
// GeoJSON / Shapefile / KML / CSV 下载。

import type { Feature, FeatureCollection, Position } from "geojson";
import { gcj02ToWgs84 } from "@/lib/coord/transform";
import { boundaryNodes } from "@/lib/boundaries-data";

// ─────────────────────────────────────────────────────────────
// 类别定义
// ─────────────────────────────────────────────────────────────

export type OsmCategorySlug =
  | "roads"
  | "buildings"
  | "poi"
  | "water"
  | "landuse"
  | "transit"
  | "parks";

export type OsmCategory = {
  slug: OsmCategorySlug;
  zh: string;
  en: string;
  /** 中文简介（落地页与卡片用） */
  descZh: string;
  descEn: string;
  /** Overpass 元素选择器：nw / way / nwr */
  selector: "nw" | "way" | "nwr";
  /** Overpass 标签过滤条件，如 ["highway"] 或 ["amenity"]["shop"]["tourism"] */
  tagFilter: string;
  /** 面积护栏（km²）：超过此值的区域禁止查询，避免公共服务超时 */
  maxAreaKm2: number;
  /** Overpass 查询超时（秒） */
  timeout: number;
  /** 地图配色 */
  color: string;
  /** 几何类型说明（地图分层与文案） */
  kinds: ("point" | "line" | "polygon")[];
};

export const osmCategories: OsmCategory[] = [
  {
    slug: "poi",
    zh: "兴趣点 POI",
    en: "Points of Interest",
    descZh: "餐饮、商店、酒店、学校、医院、银行等兴趣点，含名称与分类标签。",
    descEn: "Restaurants, shops, hotels, schools, hospitals, banks and more, with names and category tags.",
    selector: "nw",
    tagFilter: '["amenity"]["shop"]["tourism"]',
    maxAreaKm2: 20000,
    timeout: 120,
    color: "#d97706",
    kinds: ["point", "polygon"],
  },
  {
    slug: "roads",
    zh: "道路网络",
    en: "Road Network",
    descZh: "高速、国道、城市主干道到街巷的完整道路线网，含道路等级与名称。",
    descEn: "The full road network from motorways and trunk roads down to residential streets, with road class and names.",
    selector: "way",
    tagFilter: '["highway"]',
    maxAreaKm2: 3000,
    timeout: 150,
    color: "#2563eb",
    kinds: ["line"],
  },
  {
    slug: "buildings",
    zh: "建筑轮廓",
    en: "Building Footprints",
    descZh: "建筑物 footprint 面数据，含高度、层数、用途等标签（覆盖度因城市而异）。",
    descEn: "Building footprint polygons with height, levels and usage tags where mapped (coverage varies by city).",
    selector: "nwr",
    tagFilter: '["building"]',
    maxAreaKm2: 400,
    timeout: 180,
    color: "#dc2626",
    kinds: ["polygon"],
  },
  {
    slug: "transit",
    zh: "公共交通",
    en: "Public Transit",
    descZh: "地铁、轻轨、铁路线路与站点、公交站点，含线路名称与运营信息。",
    descEn: "Metro, light rail and railway lines with stations and bus stops, including route names and operators.",
    selector: "nwr",
    tagFilter: '["railway"]["public_transport"]["highway"="bus_stop"]',
    maxAreaKm2: 10000,
    timeout: 120,
    color: "#7c3aed",
    kinds: ["point", "line"],
  },
  {
    slug: "water",
    zh: "水系河流",
    en: "Water Features",
    descZh: "河流、溪流、渠道等水系线与湖泊、水库、河流面。",
    descEn: "Rivers, streams and canals as lines, plus lakes, reservoirs and riverbank polygons.",
    selector: "nwr",
    tagFilter: '["waterway"]["natural"="water"]["landuse"="reservoir"]',
    maxAreaKm2: 8000,
    timeout: 150,
    color: "#0891b2",
    kinds: ["line", "polygon"],
  },
  {
    slug: "landuse",
    zh: "土地利用",
    en: "Land Use",
    descZh: "居住、商业、工业、农林等土地利用分区面数据。",
    descEn: "Residential, commercial, industrial, agricultural and forest land-use zones as polygons.",
    selector: "nwr",
    tagFilter: '["landuse"]',
    maxAreaKm2: 2000,
    timeout: 150,
    color: "#65a30d",
    kinds: ["polygon"],
  },
  {
    slug: "parks",
    zh: "公园绿地",
    en: "Parks & Green Spaces",
    descZh: "公园、绿地、花园、林地面与休闲娱乐设施。",
    descEn: "Parks, green spaces, gardens, woods and leisure facilities as polygons.",
    selector: "nwr",
    tagFilter: '["leisure"]["natural"~"^(wood|scrub|grassland|heath)$"]',
    maxAreaKm2: 8000,
    timeout: 120,
    color: "#16a34a",
    kinds: ["point", "polygon"],
  },
];

export const osmCategoryMap = new Map(osmCategories.map((c) => [c.slug, c]));

export function getOsmCategory(slug: string): OsmCategory | undefined {
  return osmCategoryMap.get(slug as OsmCategorySlug);
}

// ─────────────────────────────────────────────────────────────
// 生成落地页的区域清单：全部省级 + 省会/首府城市级
// （区县级不做静态页 —— 量大、OSM 数据覆盖参差，但交互中可选）
// ─────────────────────────────────────────────────────────────

/** 省会 / 首府城市的 adcode（地级节点） */
export const provincialCapitalAdcodes = [
  130100, // 石家庄
  140100, // 太原
  150100, // 呼和浩特
  210100, // 沈阳
  220100, // 长春
  230100, // 哈尔滨
  320100, // 南京
  330100, // 杭州
  340100, // 合肥
  350100, // 福州
  360100, // 南昌
  370100, // 济南
  410100, // 郑州
  420100, // 武汉
  430100, // 长沙
  440100, // 广州
  450100, // 南宁
  460100, // 海口
  510100, // 成都
  520100, // 贵阳
  530100, // 昆明
  540100, // 拉萨
  610100, // 西安
  620100, // 兰州
  630100, // 西宁
  640100, // 银川
  650100, // 乌鲁木齐
];

/** 落地页区域集合：省级（含直辖市/港澳台）+ 省会城市 */
export function osmLandingAdcodes(): number[] {
  const provinces = boundaryNodes.filter((n) => n.l === "province").map((n) => n.a);
  const capitals = provincialCapitalAdcodes.filter((a) => boundaryNodes.some((n) => n.a === a));
  return [...provinces, ...capitals];
}

// ─────────────────────────────────────────────────────────────
// Overpass 查询构建
// ─────────────────────────────────────────────────────────────

/**
 * Overpass 公共实例（failover 依次尝试）。
 * 说明：overpass-api.de 官方实例（z/lz4 为同一服务的平行后端）承载力最大，
 * 但会对滥用 IP 段永久封禁（部分国内共享出口中招）；kumi / private.coffee
 * 为独立社区代理，承载力小但封禁策略独立。客户端按用户自身 IP 计费配额，
 * 不存在整站被封风险，逐个尝试即可。
 */
export const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://z.overpass-api.de/api/interpreter",
  "https://lz4.overpass-api.de/api/interpreter",
];

type JsonFeature = Feature & { geometry: NonNullable<Feature["geometry"]> };

/** 遍历几何坐标（与 BoundaryViewer 中同构，但这里输出 poly 字符串所需的经纬度） */
function walkPositions(geom: JsonFeature["geometry"], fn: (lng: number, lat: number) => void): void {
  const walk = (coords: unknown): void => {
    if (!Array.isArray(coords)) return;
    if (typeof coords[0] === "number") {
      fn((coords as number[])[0], (coords as number[])[1]);
      return;
    }
    (coords as unknown[]).forEach(walk);
  };
  if (geom.type === "GeometryCollection") {
    geom.geometries.forEach((g) => walkPositions(g as JsonFeature["geometry"], fn));
    return;
  }
  walk((geom as { coordinates: unknown }).coordinates);
}

/** 取几何的「最大外环」（按顶点数），返回 [lng,lat][] */
export function outerRingOf(feature: Feature): Position[] {
  const geom = feature.geometry;
  if (!geom) return [];
  let best: Position[] = [];
  const consider = (ring: Position[]) => {
    if (ring.length > best.length) best = ring;
  };
  if (geom.type === "Polygon") {
    if (geom.coordinates[0]) consider(geom.coordinates[0] as Position[]);
  } else if (geom.type === "MultiPolygon") {
    for (const poly of geom.coordinates) {
      if (poly[0]) consider(poly[0] as Position[]);
    }
  }
  return best;
}

/**
 * 把 GCJ02 边界外环转为 Overpass poly 过滤串。
 * - 转 WGS84（Overpass 数据为 WGS84）
 * - 均匀抽稀到约 maxPts 个点（过大查询串会被服务端拒绝且解析慢）
 * - 输出格式 "lat lng lat lng …"（Overpass poly 用 纬 经 顺序！）
 */
export function boundaryToPolyString(feature: Feature, maxPts = 280): string {
  const ring = outerRingOf(feature);
  if (ring.length < 3) return "";
  // 去闭合点
  const pts = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
    ? ring.slice(0, -1)
    : ring;
  const step = Math.max(1, Math.ceil(pts.length / maxPts));
  const out: string[] = [];
  for (let i = 0; i < pts.length; i += step) {
    const [lng, lat] = pts[i];
    const wgs = gcj02ToWgs84(lng, lat);
    out.push(`${wgs.lat.toFixed(5)} ${wgs.lng.toFixed(5)}`);
  }
  return out.join(" ");
}

/** 用 WGS84 外环估算区域面积（km²，球面近似）—— 用于查询前的面积护栏 */
export function estimateAreaKm2(feature: Feature): number {
  const ring = outerRingOf(feature);
  if (ring.length < 3) return 0;
  // 球面面积（与 lib/geo/area 同思路的简化版，只需量级准确）
  const R = 6371008.8;
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];
    sum += ((x2 - x1) * Math.PI) / 180 * (2 + Math.sin((y1 * Math.PI) / 180) + Math.sin((y2 * Math.PI) / 180));
  }
  return Math.abs((sum * R * R) / 2) / 1e6;
}

/** 组装完整 Overpass QL 查询 */
export function buildOverpassQuery(cat: OsmCategory, polyStr: string): string {
  return (
    `[out:json][timeout:${cat.timeout}];\n` +
    `${cat.selector}${cat.tagFilter}(poly:"${polyStr}");\n` +
    `(._;>;);\n` +
    `out body;`
  );
}

// ─────────────────────────────────────────────────────────────
// Overpass 请求（多镜像 failover）
// ─────────────────────────────────────────────────────────────

export type OverpassResult = {
  /** Overpass 原始 JSON（elements 数组） */
  json: unknown;
  /** 实际命中的镜像 */
  endpoint: string;
  elapsedMs: number;
};

export class OverpassError extends Error {
  constructor(
    message: string,
    /** 全部镜像均失败时的逐镜像错误 */
    public readonly attempts: string[]
  ) {
    super(message);
  }
}

/**
 * 依次尝试各 Overpass 镜像，单个镜像 25 秒未响应即切换下一个。
 * 查询本身耗时取决于数据量，客户端中止只影响传输阶段；
 * 服务端超时由 QL 内 timeout 控制。
 */
export async function queryOverpass(
  query: string,
  onEndpoint?: (endpoint: string, attempt: number, total: number) => void
): Promise<OverpassResult> {
  // 客户端中止时限 = QL timeout + 网络传输余量（90s），
  // 镜像级联时总耗时可能较长，UI 有进度提示
  const qlTimeout = Number(/timeout:(\d+)/.exec(query)?.[1] ?? 60);
  const total = OVERPASS_ENDPOINTS.length;
  const attempts: string[] = [];
  for (let i = 0; i < total; i++) {
    const endpoint = OVERPASS_ENDPOINTS[i];
    onEndpoint?.(endpoint, i + 1, total);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), (qlTimeout + 90) * 1000);
    const started = Date.now();
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body: `data=${encodeURIComponent(query)}`,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: ctrl.signal,
      });
      if (!res.ok) {
        attempts.push(`${endpoint}: HTTP ${res.status}`);
        continue;
      }
      const text = await res.text();
      // Overpass 服务端错误（限流/后端故障）以 HTTP 200 + XML 返回，需识别后跳过
      if (!text.trimStart().startsWith("{")) {
        const msg = /<strong[^>]*>Error<\/strong>:\s*([^<]+)/.exec(text)?.[1]?.trim() ?? "non-JSON response";
        attempts.push(`${endpoint}: ${msg.slice(0, 120)}`);
        continue;
      }
      const json = JSON.parse(text);
      // 官方实例的永久封禁也以 JSON 错误返回
      if (json && typeof json === "object" && "error" in json && !("elements" in json)) {
        attempts.push(`${endpoint}: ${String((json as { error: unknown }).error).slice(0, 120)}`);
        continue;
      }
      return { json, endpoint, elapsedMs: Date.now() - started };
    } catch (e) {
      attempts.push(`${endpoint}: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new OverpassError("all overpass endpoints failed", attempts);
}

// ─────────────────────────────────────────────────────────────
// Overpass JSON → GeoJSON（osmtogeojson 封装，动态加载控制包体）
// ─────────────────────────────────────────────────────────────

export async function osmJsonToGeojson(osmJson: unknown): Promise<FeatureCollection> {
  const mod = await import("osmtogeojson");
  const convert = (mod as unknown as { default?: (d: unknown, o?: object) => FeatureCollection }).default ??
    (mod as unknown as (d: unknown, o?: object) => FeatureCollection);
  return convert(osmJson, { flatProperties: true });
}

/** 拆分 FeatureCollection 的点/线/面数量（统计与分层用） */
export function countByKind(fc: FeatureCollection): { point: number; line: number; polygon: number } {
  let point = 0;
  let line = 0;
  let polygon = 0;
  for (const f of fc.features) {
    const t = f.geometry?.type;
    if (t === "Point" || t === "MultiPoint") point++;
    else if (t === "LineString" || t === "MultiLineString") line++;
    else if (t === "Polygon" || t === "MultiPolygon") polygon++;
  }
  return { point, line, polygon };
}
