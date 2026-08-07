// 站点全局配置
export const siteConfig = {
  name: "GIS工具箱",
  title: "GIS工具箱 · 免费在线地理空间工具",
  description:
    "免费在线 GIS 工具箱：经纬度/坐标系转换（WGS84 / GCJ02 / BD09）、度分秒转换、距离与面积计算、GeoJSON 在线查看、Shapefile 查看、KML / GPX 转 GeoJSON。全部在浏览器端运行，数据不上传。",
  url: "https://gistools.planetgis.cn",
  locale: "zh-CN",
  copyright: "星球小捕手",
  // 百度统计
  baiduAnalyticsId: "06f2397b2dd8d8c7dd52f049629faee6",
  // Google Analytics 4
  googleAnalyticsId: "G-NDHZ9BC1EZ",
  // 外链
  links: {
    planetgis: { name: "星球小捕手", url: "https://planetgis.cn/" },
    geojsonToShp: { name: "GeoJSON转SHP工具", url: "https://covertool.planetgis.cn/" },
  },
};

export type SiteConfig = typeof siteConfig;
