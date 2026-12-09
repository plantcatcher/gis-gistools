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
  // CARTO 底图 key，申请地址 https://carto.com/basemaps/apikey/ ；
  // 留空时全球底图回退为 OSM 官方瓦片；建议在 CARTO 后台限制 referer 为本站域名
  cartoBasemapKey: "cb1_5nhy_1_1e3fcf734954430bdf7737c6",
  // 外链
  links: {
    planetgis: { name: "星球小捕手", nameEn: "PlanetGIS", url: "https://planetgis.cn/" },
    geojsonToShp: { name: "GeoJSON转SHP工具", nameEn: "GeoJSON to SHP", url: "https://covertool.planetgis.cn/" },
  },
  // Adsterra 广告位配置。
  // 实际广告代码放在 public/ads/*.html（Adsterra 官方原样代码），组件用同源 iframe 引入；
  // 这里的 key 用于「是否启用」判断，改动广告位时两边保持一致即可。
  // key 为空时：生产环境不渲染（不占位），开发环境显示虚线占位框方便预览位置。
  ads: {
    banner728x90: "f2b7a46345f9156025de0dbf1ba4be33", // 桌面端横幅：工具页结果下方、博客文中
    banner320x50: "e3be934c43b0913e289cded9fd6528af", // 移动端横幅：同上位置的手机版
    banner160x600: "e8f01f0a1248542023e92b947d1dc59d", // 宽屏两侧竖幅（≥1440px 屏幕才显示）
    // Native Banner：key 与完整脚本地址（Adsterra 代码中 <script src="..."> 的值）
    nativeKey: "9204e0935029f30cd886edd3d23070e9",
    nativeSrc: "https://bellnewyork.org/21/9204e0935029f30cd886edd3d23070e9",
  },
};

/** 站内路径转绝对 URL（结构化数据、sitemap 需要绝对地址） */
export function absUrl(path = "/"): string {
  return new URL(path, siteConfig.url).toString();
}

export type SiteConfig = typeof siteConfig;
