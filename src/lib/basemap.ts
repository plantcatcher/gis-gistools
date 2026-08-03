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
