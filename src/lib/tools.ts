// 工具注册表（单一数据源：首页展示、sitemap、导航均依赖此数据）
export type ToolCategory = "coord" | "calc" | "viewer" | "convert";

export type Tool = {
  slug: string;
  title: string;
  description: string;
  category: ToolCategory;
  keywords: string[];
  status: "live" | "soon";
};

export const categoryLabels: Record<ToolCategory, string> = {
  coord: "坐标转换",
  calc: "几何计算",
  viewer: "在线查看",
  convert: "格式转换",
};

export const tools: Tool[] = [
  {
    slug: "coordinate-converter",
    title: "经纬度 / 坐标系转换",
    description: "WGS84、GCJ02（火星坐标）、BD09（百度坐标）互转，支持度分秒与十进制切换，实时计算。",
    category: "coord",
    keywords: ["经纬度转换", "坐标转换", "WGS84转GCJ02", "GCJ02转BD09", "火星坐标", "百度坐标", "度分秒转换"],
    status: "live",
  },
  {
    slug: "distance-calculator",
    title: "两点距离计算",
    description: "同时计算 Haversine 球面距离与 Vincenty 椭球精确距离，支持米 / 千米 / 英里 / 海里换算。",
    category: "calc",
    keywords: ["经纬度距离", "Haversine", "Vincenty", "球面距离", "两点距离", "地理距离"],
    status: "live",
  },
  {
    slug: "area-calculator",
    title: "多边形面积计算",
    description: "根据多个经纬度顶点计算球面多边形面积，支持平方米 / 平方千米 / 亩 / 公顷 / 英亩换算。",
    category: "calc",
    keywords: ["多边形面积", "球面面积", "地块面积", "经纬度面积", "亩计算"],
    status: "live",
  },
  {
    slug: "utm-converter",
    title: "UTM 坐标转换",
    description: "WGS84 经纬度与 UTM 投影坐标双向互转，自动识别带号与半球，精度优于 1cm。",
    category: "coord",
    keywords: ["UTM转换", "UTM坐标", "WGS84转UTM", "UTM转WGS84", "UTM投影", "easting northing"],
    status: "live",
  },
  {
    slug: "buffer",
    title: "缓冲区生成",
    description: "围绕点、线、面生成指定半径的缓冲区，基于 Turf.js 在浏览器端计算，支持米/千米/英里。",
    category: "calc",
    keywords: ["缓冲区", "buffer", "Turf", "地理缓冲", "点缓冲", "线缓冲", "面缓冲"],
    status: "live",
  },
  {
    slug: "geojson-viewer",
    title: "GeoJSON 在线查看器",
    description: "粘贴或上传 GeoJSON，立即在地图上可视化，支持属性表查看与下载。",
    category: "viewer",
    keywords: ["GeoJSON查看器", "GeoJSON viewer", "在线查看GeoJSON", "GeoJSON可视化", "GeoJSON地图", "GeoJSON解析"],
    status: "live",
  },
  {
    slug: "shapefile-viewer",
    title: "Shapefile 在线查看",
    description: "上传 .shp 或 .zip 文件，浏览器端解析并在地图展示，可导出为 GeoJSON。",
    category: "viewer",
    keywords: ["Shapefile查看", "shp在线查看", "shapefile viewer", "shp转geojson", "shapefile转geojson", "shp解析"],
    status: "live",
  },
  {
    slug: "kml-to-geojson",
    title: "KML 转 GeoJSON",
    description: "上传或粘贴 KML，一键转换为标准 GeoJSON，支持下载与地图预览。",
    category: "convert",
    keywords: ["KML转GeoJSON", "kml to geojson", "KML转换", "KML在线转换", "KML解析", "谷歌地球转GeoJSON"],
    status: "live",
  },
  {
    slug: "gpx-to-geojson",
    title: "GPX 转 GeoJSON",
    description: "将 GPX 轨迹文件转换为 GeoJSON LineString / MultiLineString，便于二次开发。",
    category: "convert",
    keywords: ["GPX转GeoJSON", "gpx to geojson", "GPX转换", "GPX轨迹转换", "GPX解析", "GPX viewer"],
    status: "live",
  },
  {
    slug: "batch-coordinate-converter",
    title: "批量坐标转换",
    description: "批量上传 CSV 坐标数据，一键将 WGS84、GCJ02（火星坐标）、BD09（百度坐标）互转，结果可直接下载。",
    category: "coord",
    keywords: ["批量坐标转换", "CSV坐标转换", "批量WGS84转GCJ02", "批量坐标偏移", "Excel坐标转换", "批量经纬度转换"],
    status: "live",
  },
  {
    slug: "wkt-converter",
    title: "WKT 与 GeoJSON 互转",
    description: "WKT (Well-Known Text) 与 GeoJSON 双向转换，支持 Point、LineString、Polygon 等所有常见几何类型。",
    category: "convert",
    keywords: ["WKT转GeoJSON", "GeoJSON转WKT", "WKT转换", "Well-Known Text", "WKT解析", "WKT在线转换"],
    status: "live",
  },
  {
    slug: "topojson-to-geojson",
    title: "TopoJSON 转 GeoJSON",
    description: "粘贴或上传 TopoJSON 文件，一键转换为标准 GeoJSON，支持地图预览与下载。",
    category: "convert",
    keywords: ["TopoJSON转GeoJSON", "topojson to geojson", "TopoJSON转换", "TopoJSON解析", "TopoJSON在线转换"],
    status: "live",
  },
  {
    slug: "csv-to-geojson",
    title: "CSV 转 GeoJSON",
    description: "将包含经纬度的 CSV 数据转换为 GeoJSON Point 要素，支持自定义列名与地图预览。",
    category: "convert",
    keywords: ["CSV转GeoJSON", "csv to geojson", "CSV转换", "CSV坐标转换", "Excel转GeoJSON", "CSV点数据转换"],
    status: "live",
  },
  {
    slug: "geojson-export",
    title: "GeoJSON 转 KML / GPX / CSV",
    description: "将 GeoJSON 反向导出为 KML（Google Earth）、GPX（轨迹）或 CSV（表格），浏览器端处理，结果可一键下载。",
    category: "convert",
    keywords: ["GeoJSON转KML", "GeoJSON转GPX", "GeoJSON转CSV", "KML导出", "GPX导出", "地理格式转换"],
    status: "live",
  },
  {
    slug: "coordinate-picker",
    title: "地图坐标拾取器",
    description: "在交互地图上单击拾取经纬度，同时给出 WGS84、GCJ02（火星坐标）、BD09（百度坐标）与度分秒。",
    category: "coord",
    keywords: ["坐标拾取", "地图取点", "经纬度拾取", "地图坐标", "点击获取坐标", "坐标拾取器"],
    status: "live",
  },
  {
    slug: "geojson-formatter",
    title: "GeoJSON 格式化 / 校验",
    description: "在线格式化美化、压缩 GeoJSON，并进行结构校验（类型、坐标范围、多边形环闭合），输出要素统计与边界框。",
    category: "convert",
    keywords: ["GeoJSON格式化", "GeoJSON校验", "GeoJSON美化", "GeoJSON压缩", "GeoJSON验证", "JSON校验"],
    status: "live",
  },
  {
    slug: "geometry-tools",
    title: "几何运算工具",
    description: "基于浏览器端计算质心、边界框、凸包，对线面进行 Douglas-Peucker 简化，以及合并与按顶点炸开。",
    category: "calc",
    keywords: ["几何运算", "质心计算", "凸包", "Douglas-Peucker简化", "几何合并", "GeoJSON运算"],
    status: "live",
  },
  {
    slug: "projection-converter",
    title: "投影坐标转换",
    description: "WGS84 经纬度与 Web Mercator(EPSG:3857) 互转；与高斯-克吕格(CGCS2000) 3°/6° 分带互转；七参数基准变换。",
    category: "coord",
    keywords: ["投影转换", "高斯-克吕格", "Web Mercator", "EPSG3857", "CGCS2000", "七参数基准变换", "布尔莎"],
    status: "live",
  },
  {
    slug: "geojson-editor",
    title: "GeoJSON 在线绘制编辑器",
    description: "在交互地图上绘制点、线、面，编辑要素属性，导入已有 GeoJSON 并一键导出，浏览器端处理。",
    category: "convert",
    keywords: ["GeoJSON编辑器", "地图绘制", "GeoJSON绘制", "在线绘制点线面", "GeoJSON属性编辑", "地图标注"],
    status: "live",
  },
];

export function getTool(slug: string): Tool | undefined {
  return tools.find((t) => t.slug === slug);
}

export function getLiveTools(): Tool[] {
  return tools.filter((t) => t.status === "live");
}
