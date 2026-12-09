import type {
  Map,
  RasterLayerSpecification,
  RasterSourceSpecification,
  StyleSpecification,
} from "maplibre-gl";
import { siteConfig } from "@/lib/site";

const CARTO_KEY = siteConfig.cartoBasemapKey.trim();
const OSM_TILES = ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"];
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 贡献者';

// 主底图：有 CARTO key 时用 CARTO 浅色（light_all），4 个子域名均匀分散请求，
// 规避单源限流；无 key 时回退为 OSM 官方瓦片（CARTO 无 key 返回 "API KEY REQUIRED" 水印）。
// 注意：MapLibre 对 raster 源的 tiles 数组按 (x+y) % urls.length 分摊子域，
// 并不会在源之间 failover —— 混入不同来源的瓦片会拼成棋盘格，
// 因此这里必须只放同一底图的地址。
export const BASEMAP_TILES = CARTO_KEY
  ? ["a", "b", "c", "d"].map(
      (s) =>
        `https://${s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png?key=${encodeURIComponent(CARTO_KEY)}`
    )
  : OSM_TILES;

export const BASEMAP_ATTRIBUTION = CARTO_KEY
  ? `${OSM_ATTRIBUTION} &copy; <a href="https://carto.com/attributions">CARTO</a>`
  : OSM_ATTRIBUTION;

// 底图 source/layer 的固定 id，初始样式与 swapBasemap 共用
export const BASE_SOURCE_ID = "base";
export const BASE_LAYER_ID = "base-tiles";

/** 共享底图样式（浅色） */
export function baseMapStyle(): StyleSpecification {
  return {
    version: 8,
    sources: {
      [BASE_SOURCE_ID]: {
        type: "raster",
        tiles: BASEMAP_TILES,
        tileSize: 256,
        attribution: BASEMAP_ATTRIBUTION,
      },
    },
    layers: [
      {
        id: BASE_LAYER_ID,
        type: "raster",
        source: BASE_SOURCE_ID,
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  };
}

// ─────────────────────────────────────────────────────────────
// 可切换底图（含国内可访问源）
// 注意坐标系：拾取器点击地图得到的是「该底图瓦片坐标系」下的坐标，
// 因此每种底图必须声明其 coordSystem，供上层做坐标换算。
// ─────────────────────────────────────────────────────────────

export type BasemapId = "osm" | "amap";
export type BasemapCoord = "WGS84" | "GCJ02";

export interface BasemapDef {
  id: BasemapId;
  name: string;
  /** 英文界面显示名 */
  nameEn: string;
  /** 该底图瓦片所遵循的坐标系，拾取到的坐标即属此系 */
  coord: BasemapCoord;
  /** raster 瓦片模板（同底图子域分摊请求，不跨源 failover） */
  tiles: string[];
  attribution: string;
  /** 仅作界面提示：是否国内访问更稳 */
  domestic: boolean;
}

export const BASEMAPS: Record<BasemapId, BasemapDef> = {
  // OSM + CARTO：全球标准，瓦片为 WGS84（GPS）。国内访问可能偏慢/不稳定。
  osm: {
    id: "osm",
    name: "OSM / CARTO（全球）",
    nameEn: "OSM / CARTO (Global)",
    coord: "WGS84",
    tiles: BASEMAP_TILES,
    attribution: BASEMAP_ATTRIBUTION,
    domestic: false,
  },
  // 高德栅格瓦片：国内访问稳定、加载快。瓦片为 GCJ02（火星坐标系）。
  amap: {
    id: "amap",
    name: "高德地图（国内）",
    nameEn: "AMap (China)",
    coord: "GCJ02",
    tiles: [
      "https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}",
      "https://webrd02.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}",
      "https://webrd03.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}",
      "https://webrd04.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=7&x={x}&y={y}&z={z}",
    ],
    attribution:
      '&copy; <a href="https://amap.com/">高德地图</a> GS(2023)4196号',
    domestic: true,
  },
};

/** 按语言取底图显示名 */
export function basemapName(id: BasemapId, lang: "zh" | "en"): string {
  return lang === "en" ? BASEMAPS[id].nameEn : BASEMAPS[id].name;
}

/** 底图 raster source/layer 定义（basemapStyleFor 与 swapBasemap 共用） */
function baseSpec(id: BasemapId): {
  source: RasterSourceSpecification;
  layer: RasterLayerSpecification;
} {
  const def = BASEMAPS[id];
  return {
    source: {
      type: "raster",
      tiles: def.tiles,
      tileSize: 256,
      attribution: def.attribution,
    },
    layer: {
      id: BASE_LAYER_ID,
      type: "raster",
      source: BASE_SOURCE_ID,
      minzoom: 0,
      maxzoom: 19,
    },
  };
}

/** 按底图 id 生成 MapLibre StyleSpecification */
export function basemapStyleFor(id: BasemapId): StyleSpecification {
  const spec = baseSpec(id);
  return {
    version: 8,
    sources: { [BASE_SOURCE_ID]: spec.source },
    layers: [spec.layer],
  };
}

/**
 * 原地切换底图：只替换底图 raster 源（瓦片 + 版权信息），
 * 保留所有覆盖层 source/layer 与当前视图。需在样式加载完成后调用。
 */
export function swapBasemap(map: Map, id: BasemapId) {
  const spec = baseSpec(id);
  if (map.getLayer(BASE_LAYER_ID)) map.removeLayer(BASE_LAYER_ID);
  if (map.getSource(BASE_SOURCE_ID)) map.removeSource(BASE_SOURCE_ID);
  map.addSource(BASE_SOURCE_ID, spec.source);
  // 插到首个非底图图层之前，保证覆盖层仍在底图之上
  const firstOverlay = map.getStyle().layers?.find((l) => l.id !== BASE_LAYER_ID)?.id;
  map.addLayer(spec.layer, firstOverlay);
}
