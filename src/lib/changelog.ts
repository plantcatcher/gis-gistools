// 更新日志数据
export type ChangelogEntry = {
  version: string;
  date: string;
  type: "release" | "feature" | "fix" | "improvement";
  title: string;
  items: string[];
};

export const changelog: ChangelogEntry[] = [
  {
    version: "1.10.0",
    date: "2026-12-10",
    type: "feature",
    title: "阶段11：OpenStreetMap 分类数据下载",
    items: [
      "新增「OSM 数据下载」板块：按行政区划在线查询 OpenStreetMap 开源数据，覆盖道路网络、建筑轮廓、兴趣点 POI、公共交通、水系、土地利用、公园绿地七大类别",
      "查询范围复用行政区划树（省 / 市 / 区县三级联动），浏览器直连 Overpass API 公共镜像（自动 failover），结果转 GeoJSON 后可下载 GeoJSON（WGS84 / GCJ02）、Shapefile、KML、CSV",
      "按类别设置面积护栏：重型类别（建筑、道路）限区县级范围，避免公共服务超时；超范围引导下级区县或 Geofabrik 批量提取",
      "生成「类别 × 省级 / 省会城市」约 470 个中英双语长尾落地页，数据为原生 WGS84 无偏移坐标，ODbL 协议署名自动附带",
    ],
  },
  {
    version: "1.9.0",
    date: "2026-12-09",
    type: "feature",
    title: "阶段10：地址转经纬度与热力图生成器",
    items: [
      "新增「地址转经纬度」工具：地理编码批量查询（每行一个地址），基于 OpenStreetMap Nominatim 无需密钥，结果含 GCJ02 / BD09 换算列，可下载 CSV / GeoJSON",
      "新增「热力图生成器」：粘贴或上传 CSV / GeoJSON 点数据一键生成交互热力图，GPU 渲染支持数十万点，权重列、半径/强度/透明度调节、OSM/高德底图切换与 PNG 导出",
    ],
  },
  {
    version: "1.8.0",
    date: "2026-12-09",
    type: "feature",
    title: "阶段9：行政区划边界下载与逆地理编码",
    items: [
      "新增「行政区划边界」数据板块：全国省、地、县三级 3000+ 区划边界免费下载，支持 GeoJSON（GCJ02 / WGS84）、Shapefile、KML 四种格式",
      "每个区划独立页面：在线地图预览（默认高德底图零偏移）、面积与周长自动计算、面包屑与下辖子区划导航，数据来源于高德行政区划",
      "新增「逆地理编码」工具：输入或地图拾取经纬度查询详细地址，基于 OpenStreetMap Nominatim，无需密钥，支持地址分级组成查看与一键复制",
    ],
  },
  {
    version: "1.7.0",
    date: "2026-12-09",
    type: "feature",
    title: "阶段8：Excel 批量转换、GeoJSON 转 SHP、地图测距与分享链接",
    items: [
      "「批量坐标转换」升级支持 Excel：直接上传 .xlsx / .xls 文件（读取第一个工作表），转换结果可下载为 Excel 或 CSV",
      "新增「GeoJSON 转 Shapefile」工具：浏览器端生成 .shp/.shx/.dbf/.prj 打包下载，属性 UTF-8 编码中文不乱码，可直接用于 QGIS / ArcGIS",
      "新增「地图测距测面」工具：在地图上连点测距、圈地测面，支持亩/公顷/英里等单位与分段显示，双击结束测量",
      "新增「复制分享链接」：坐标转换、两点距离、面积计算、坐标拾取、地图测距的输入会编码进链接（URL hash），打开链接即还原，数据不经过服务器",
    ],
  },
  {
    version: "1.6.0",
    date: "2026-08-07",
    type: "feature",
    title: "阶段7：全站底图切换（新增高德国内底图）",
    items: [
      "全站 11 个带地图的工具新增「底图切换」：地图左上角可一键切换 OSM/CARTO 全球底图与高德地图国内底图",
      "新增高德地图底图（GCJ02 火星坐标系），国内访问稳定、免 API key，解决 OSM 国内可能打不开的问题",
      "切换底图时矢量要素自动按目标坐标系重投影对齐路网，避免 WGS84 要素在 GCJ02 高德底图上偏移上百米",
      "GeoJSON 编辑器绘制的点线面与导入文件始终以标准 WGS84 存储，导出的 GeoJSON 不受当前底图坐标系影响",
      "抽离共享底图切换组件 BasemapSwitcher 统一维护，所有地图工具一次更新即生效",
    ],
  },
  {
    version: "1.5.0",
    date: "2026-08-03",
    type: "feature",
    title: "阶段6：GeoJSON 绘制编辑器与底图增强",
    items: [
      "新增「GeoJSON 在线绘制编辑器」：在交互地图上绘制点 / 线 / 面，编辑要素属性（名称与自定义字段），导入已有 GeoJSON 并一键导出",
      "地图底图新增 CARTO 暗色备用瓦片源，OpenStreetMap 官方瓦片限流时自动 failover，提升大流量下可用性",
      "全站地图统一抽离为共享底图样式，便于后续维护与扩展",
    ],
  },
  {
    version: "1.4.0",
    date: "2026-08-03",
    type: "feature",
    title: "阶段5：六个格式与坐标工具上线",
    items: [
      "新增「GeoJSON 转 KML / GPX / CSV」反向转换，补齐格式互转能力",
      "新增「地图坐标拾取器」：点击地图取点，同时输出 WGS84 / GCJ02 / BD09 与度分秒",
      "新增「GeoJSON 格式化 / 校验」：美化、压缩与结构校验（类型、坐标范围、多边形环闭合）",
      "新增「几何运算工具」：质心、边界框、凸包、Douglas-Peucker 简化与合并",
      "新增「缓冲区生成」：围绕点 / 线 / 面生成指定半径的缓冲（补齐此前占位项）",
      "新增「投影坐标转换」：Web Mercator(EPSG:3857)、高斯-克吕格(CGCS2000) 与布尔莎七参数基准变换",
    ],
  },
  {
    version: "1.3.0",
    date: "2026-07-31",
    type: "feature",
    title: "新增博客文章与更新日志",
    items: [
      "新增「博客」板块，发布 12 篇技术文章，详解各工具的原理与使用方法",
      "新增「更新日志」页面，记录所有版本更新内容",
      "导航栏新增「博客」「日志」入口",
      "站点域名正式启用：gistools.planetgis.cn",
      "Footer 新增版权归属（星球小捕手）与外部链接",
    ],
  },
  {
    version: "1.2.0",
    date: "2026-07-31",
    type: "feature",
    title: "阶段4：增长工具上线",
    items: [
      "新增「批量坐标转换」工具：支持 CSV 批量上传，WGS84/GCJ02/BD09 一键互转",
      "新增「WKT 与 GeoJSON 互转」工具：支持 7 种几何类型双向转换",
      "新增「TopoJSON 转 GeoJSON」工具：支持多 object 选择与地图预览",
      "新增「CSV 转 GeoJSON」工具：自动检测经纬度列名，保留全部属性字段",
      "自研 WKT 解析器（src/lib/geo/wkt.ts），零第三方依赖",
    ],
  },
  {
    version: "1.1.0",
    date: "2026-07-31",
    type: "feature",
    title: "阶段3：SEO 强工具上线",
    items: [
      "新增「GeoJSON 在线查看器」：粘贴/上传 GeoJSON，地图可视化 + 属性表",
      "新增「Shapefile 在线查看」：上传 .shp/.zip，浏览器端解析 + 导出 GeoJSON",
      "新增「KML 转 GeoJSON」：支持粘贴/上传 KML，一键转换 + 地图预览",
      "新增「GPX 转 GeoJSON」：GPX 轨迹文件转 LineString，便于二次开发",
      "引入 MapLibre GL JS 共享地图组件，支持 Point/LineString/Polygon 自动渲染",
    ],
  },
  {
    version: "1.0.0",
    date: "2026-07-31",
    type: "release",
    title: "初始版本发布",
    items: [
      "上线「经纬度 / 坐标系转换」工具：WGS84/GCJ02/BD09 互转 + 度分秒切换",
      "上线「两点距离计算」工具：Haversine 球面距离 + Vincenty 椭球精确距离",
      "上线「多边形面积计算」工具：球面多边形面积，支持亩/公顷/英亩换算",
      "上线「UTM 坐标转换」工具：WGS84 经纬度与 UTM 投影双向互转",
      "自研坐标转换算法，已对齐 coordtransform 权威测试向量，1e-9 精度一致",
      "采用 Next.js 14 静态导出，全部计算在浏览器端完成，零服务器成本",
    ],
  },
];
