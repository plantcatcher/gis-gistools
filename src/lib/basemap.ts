import type { StyleSpecification } from "maplibre-gl";

// 主底图 CARTO 浅色（light_all），备用 OpenStreetMap 标准瓦片。
// 浅色底图与整站浅色专业风协调；MapLibre 对 raster 源的 tiles 数组按顺序请求，
// 某个瓦片源失败会自动 failover 到下一个，规避单一源限流。
export const BASEMAP_TILES = [
  "https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png",
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
];

export const BASEMAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 贡献者 &copy; <a href="https://carto.com/attributions">CARTO</a>';

/** 共享底图样式（浅色） */
export function baseMapStyle(): StyleSpecification {
  return {
    version: 8,
    sources: {
      osm: {
        type: "raster",
        tiles: BASEMAP_TILES,
        tileSize: 256,
        attribution: BASEMAP_ATTRIBUTION,
      },
    },
    layers: [
      {
        id: "osm-tiles",
        type: "raster",
        source: "osm",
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
  /** raster 瓦片模板，按顺序 failover */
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

/** 按底图 id 生成 MapLibre StyleSpecification */
export function basemapStyleFor(id: BasemapId): StyleSpecification {
  const def = BASEMAPS[id];
  return {
    version: 8,
    sources: {
      base: {
        type: "raster",
        tiles: def.tiles,
        tileSize: 256,
        attribution: def.attribution,
      },
    },
    layers: [
      { id: "base-tiles", type: "raster", source: "base", minzoom: 0, maxzoom: 19 },
    ],
  };
}
