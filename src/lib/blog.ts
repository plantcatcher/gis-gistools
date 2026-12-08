// 博客文章注册表
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  toolSlug?: string; // 关联的工具 slug
  content: string; // Markdown 格式内容
};

export const blogPosts: BlogPost[] = [
  {
    slug: "administrative-boundary-data-guide",
    title: "行政区划边界数据：来源、坐标系与常见用法",
    description: "省市区县边界数据从哪来、GCJ02 与 WGS84 的区别、GeoJSON/Shapefile/KML 格式怎么选，以及在 Web 地图开发中的典型用法。",
    date: "2026-12-09",
    category: "数据下载",
    tags: ["行政区划", "边界数据", "GeoJSON", "Shapefile", "GCJ02"],
    content: "## 行政区划边界数据：来源、坐标系与常见用法\n\n做区域统计可视化、按行政区筛选数据、绘制省市分布图时，第一需要的往往就是行政区划边界。本文梳理边界数据的来源、坐标系差异与格式选择。\n\n### 数据从哪来\n\n国内可用的行政区划边界主要有三个来源：\n\n1. **高德 / 百度的行政区划服务**：覆盖全国省、地、县三级，更新及时，坐标系为 GCJ02（火星坐标）。阿里 DataV.GeoAtlas 把这套数据整理成了便捷的 GeoJSON 接口，本站边界数据即来源于此。\n2. **自然资源部标准地图**：法定权威版本，但以图片或测绘成果形式发布，不直接提供矢量下载。\n3. **OpenStreetMap 社区数据**：全球覆盖，坐标系 WGS84，国内区划完整度因地区而异。\n\n> 提示：网页可视化、数据筛选等用途，高德系数据完全够用；涉及出版物、官方文件的地图，必须使用标准地图并标注审图号。\n\n### GCJ02 与 WGS84 的区别\n\n国内互联网地图（高德、腾讯）使用 GCJ02 坐标系，在 WGS84 基础上做了非线性偏移，偏差约 50-500 米。因此：\n\n- 边界数据要**叠到高德 / 腾讯底图**上：直接用 GCJ02 版本，零偏移。\n- 要**叠到 OSM / Mapbox 等全球底图**，或与 GPS 轨迹、国外数据叠加：选 WGS84 版本。\n- Shapefile 进 QGIS / ArcGIS：选 WGS84（GIS 软件默认坐标系）。\n\n如果拿到手的边界与底图整体偏移几百米，十有八九是坐标系不匹配，用[坐标转换工具](/tools/coordinate-converter/)批量处理即可。\n\n### 格式怎么选\n\n- **GeoJSON**：Web 开发事实标准，Mapbox GL / Leaflet / OpenLayers 直接加载，文本格式可预览可编辑。\n- **Shapefile**：桌面 GIS（QGIS / ArcGIS）的通用格式，一个图层由 shp / shx / dbf / prj 多文件组成，注意属性表编码（本站输出为 UTF-8 并附 .cpg 声明，中文不乱码）。\n- **KML**：Google Earth 与奥维互动地图的标准格式，适合野外作业与分享。\n\n### 典型用法\n\n1. **区域下钻图**：省级 GeoJSON 上色渲染，点击下钻到市级。\n2. **空间筛选**：用边界多边形做点在面内判断，筛出某市范围内的 POI。\n3. **面积与周长量算**：球面多边形公式直接对边界计算（本站区划页面已内置）。\n\n需要哪个区划的边界，直接在[行政区划边界下载](/boundaries/)页面逐级浏览，或搜索「地名 + 边界」直达对应页面。"
  },
  {
    slug: "coordinate-conversion-guide",
    title: "WGS84、GCJ02、BD09 坐标系详解与转换指南",
    description: "深入理解国内三大坐标系的区别、偏移原理，以及如何正确进行坐标转换。",
    date: "2026-07-31",
    category: "坐标转换",
    tags: ["WGS84", "GCJ02", "BD09", "火星坐标", "坐标偏移"],
    toolSlug: "coordinate-converter",
    content: "## WGS84、GCJ02、BD09 坐标系详解与转换指南\n\n在地图开发、导航定位或地理数据整合时，开发者常遇到这样的问题：同一点位在不同地图上显示位置不一致。这往往不是 Bug，而是坐标系不统一导致的。本文系统梳理 WGS84、GCJ02、BD09 三大坐标系的关系与转换方法。\n\n### 三大坐标系概述\n\n- **WGS84**：世界大地坐标系（World Geodetic System 1984），国际通用的标准大地坐标系，GPS 芯片原始输出即为 WGS84 坐标。\n- **GCJ02**：由国家测绘地理信息局制定，俗称\"火星坐标系\"。国内各类测绘地图（如高德、腾讯地图）均采用此坐标系。\n- **BD09**：百度坐标系，在 GCJ02 基础上再次偏移加密得到，仅百度地图使用。\n\n### GCJ02 偏移原理\n\nGCJ02 的本质是国家保密局对 WGS84 坐标进行**非线性加密偏移**。它并非简单平移，而是基于一组多项式公式，对经纬度分别施加与位置相关的偏移量，偏移幅度约 50-500 米。\n\n> 由于偏移是非线性的，无法通过减去一个常量来还原，必须使用与加密过程对应的反算公式。\n\nBD09 则在 GCJ02 基础上再叠加一次偏移，偏移量同样与位置相关。\n\n### 转换算法\n\n#### WGS84 → GCJ02\n\n正向转换使用偏移公式，核心是计算经纬度方向的偏移量，关键参数为长半轴 `a = 6378245.0` 与偏心率平方 `ee = 0.00669342162296594323`：\n\n```javascript\nfunction wgs84ToGcj02(lng, lat) {\n  const a = 6378245.0;\n  const ee = 0.00669342162296594323;\n  let dLat = transformLat(lng - 105.0, lat - 35.0);\n  let dLng = transformLng(lng - 105.0, lat - 35.0);\n  const radLat = (lat / 180.0) * Math.PI;\n  let magic = 1 - ee * Math.sin(radLat) ** 2;\n  const sqrtMagic = Math.sqrt(magic);\n  dLat = (dLat * 180.0) / ((a * (1 - ee)) / (magic * sqrtMagic) * Math.PI);\n  dLng = (dLng * 180.0) / (a / sqrtMagic * Math.cos(radLat) * Math.PI);\n  return { lng: lng + dLng, lat: lat + dLat };\n}\n```\n\n#### GCJ02 → WGS84\n\n由于偏移公式非线性，直接反解精度有限。实际中采用**迭代反算**：先做一次粗略反算，再将结果代入正向公式比较误差，反复修正直至收敛。相比一步反算，迭代法往返精度可达约 `1e-7` 量级，能很好地还原原始坐标。\n\n#### 境外坐标处理\n\n对于中国境外的坐标，偏移公式本就不适用，因此需先做 `outOfChina` 判断：若经度小于 72.004 或大于 137.8347，或纬度小于 0.8293 或大于 55.8271，则判定为境外，原样返回不做转换。\n\n### 实际应用场景\n\n1. **地图开发**：将 GPS 采集的 WGS84 坐标转到 GCJ02 后，才能在国内地图上正确显示。\n2. **导航定位**：车辆轨迹数据需与地图底图坐标系对齐，避免路线偏移。\n3. **数据整合**：来自不同源（百度、高德、GPS）的数据须统一到同一坐标系后才能叠加分析。\n\n> 提示：国内地图展示必须使用 GCJ02 或 BD09，否则会出现整体性偏移。\n\n如需快速完成坐标转换，可使用 [在线坐标转换工具](/tools/coordinate-converter/)，支持 WGS84、GCJ02、BD09 之间的相互转换。"
  },
  {
    slug: "geojson-distance-calculation",
    title: "经纬度两点距离计算：Haversine 与 Vincenty 对比",
    description: "球面距离与椭球距离的算法原理、精度差异，以及何时该用哪种方法。",
    date: "2026-07-31",
    category: "几何计算",
    tags: ["Haversine", "Vincenty", "球面距离", "椭球距离"],
    toolSlug: "distance-calculator",
    content: "## 经纬度两点距离计算：Haversine 与 Vincenty 对比\n\n计算两个经纬度坐标之间的距离，是 GIS 开发中的高频需求。一个常见误区是直接用欧氏距离公式计算经纬度差值——这是错误的，因为经纬度是**球面坐标**，不同纬度上单位经度对应的实际距离并不相同。本文对比两种主流算法。\n\n### 为什么不能用欧氏距离\n\n地球近似球体，经线在两极汇聚，纬线圈长度随纬度升高而减小。在赤道附近，1 度经度约 111 公里；而在纬度 60 度处，1 度经度仅约 55 公里。因此必须使用球面或椭球面距离公式。\n\n### Haversine 公式\n\nHaversine 假设地球为**完美球体**（半径取约 6371km），基于球面三角学的半正矢函数推导而来。\n\n#### 推导思路\n\n球面余弦定理在两点距离较近时会出现大数相消问题，精度下降。Haversine 用半正矢函数 `hav(θ) = sin²(θ/2)` 改写，避免了这一问题：\n\n```javascript\nfunction haversine(p1, p2) {\n  const R = 6371008.8; // 地球平均半径（米）\n  const dLat = toRad(p2.lat - p1.lat);\n  const dLng = toRad(p2.lng - p1.lng);\n  const a = Math.sin(dLat / 2) ** 2 +\n            Math.cos(toRad(p1.lat)) * Math.cos(toRad(p2.lat)) *\n            Math.sin(dLng / 2) ** 2;\n  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));\n  return R * c; // 返回米\n}\n```\n\nHaversine 计算简单、速度快，是大多数应用的首选。\n\n### Vincenty 公式\n\nVincenty 基于地球为**旋转椭球体**的假设，采用 WGS84 椭球参数：\n\n- 长半轴 `a = 6378137 m`\n- 扁率 `f = 1/298.257223563`\n\n该公式通过迭代法求解大地线方程，收敛后即可得到两点间的大地线距离：\n\n```javascript\nfunction vincenty(p1, p2) {\n  const a = 6378137.0;\n  const f = 1 / 298.257223563;\n  const b = (1 - f) * a;\n  let lambda = (p2.lng - p1.lng) * DEG;\n  let iter = 0;\n  do {\n    // 迭代修正 lambda 直至收敛\n    // ...\n  } while (Math.abs(lambda - lambdaP) > 1e-12 && ++iter < 200);\n  // 根据收敛后的参数计算最终距离\n  return b * A_ * (sigma - deltaSigma);\n}\n```\n\n> 注意：Vincenty 在某些近乎对跖点的情况下可能不收敛，实际实现需加入兜底处理，通常回退到 Haversine。\n\n### 精度与适用场景对比\n\n- **模型**：Haversine 假设球体，Vincenty 采用 WGS84 椭球。\n- **相对误差**：Haversine 约 0.3%-0.5%，Vincenty 精度可达毫米级。\n- **计算量**：Haversine 较小，Vincenty 较大（需迭代）。\n- **适用场景**：Haversine 适合快速估算、短距离；Vincenty 适合高精度测量。\n\n总结来说，若只是估算距离，Haversine 足够；若涉及精确测量，应选 Vincenty。如需在线计算，可使用 [两点距离计算工具](/tools/distance-calculator/)。"
  },
  {
    slug: "spherical-polygon-area",
    title: "球面多边形面积计算原理与实现",
    description: "如何用经纬度顶点计算地块面积，球面过剩角算法详解，亩/公顷/英亩换算。",
    date: "2026-07-31",
    category: "几何计算",
    tags: ["多边形面积", "球面面积", "亩", "地块面积"],
    toolSlug: "area-calculator",
    content: "## 球面多边形面积计算原理与实现\n\n在土地测量、农业地块估算、城市规划等场景中，常需根据一组经纬度顶点计算多边形面积。直接套用平面几何的 shoelace（鞋带）公式会因忽略地球曲率而产生明显误差，尤其在大范围地块上。本文介绍球面多边形面积的计算原理。\n\n### 为什么不能用平面 shoelace 公式\n\n平面 shoelace 公式假设坐标是笛卡尔坐标，而经纬度是球面坐标——单位经度对应的实际距离随纬度升高而减小，直接相乘会扭曲形状。对于面积较大的地块，平面公式误差会显著累积。\n\n### 球面过剩角算法\n\n球面多边形的一个核心性质是：**其内角和大于平面多边形的内角和**，超出部分称为球面过剩角（Spherical Excess）。\n\n- 平面 n 边形内角和为 `(n-2)π`。\n- 球面 n 边形内角和为 `ΣA`，其中 A 为各顶点内角。\n- 球面过剩角 `E = ΣA - (n-2)π`。\n\n球面多边形面积公式为：\n\n```\n面积 = E × R²\n```\n\n其中 `R` 为地球半径。该公式的几何含义是：面积与球面过剩角成正比，过剩角越大，多边形覆盖的球面区域越大。\n\n### 球面梯形法\n\n实际工程实现中，更常用的是**球面梯形法**（也称球面鞋带法）。其思路是将多边形按相邻顶点分成若干边段，每个边段与赤道构成一个球面梯形，再根据顶点顺序累加各梯形的有符号面积：\n\n```javascript\nfunction sphericalArea(points) {\n  const R = 6371008.8; // 地球平均半径（米）\n  let sum = 0;\n  for (let i = 0; i < n; i++) {\n    const p1 = coords[i];\n    const p2 = coords[(i + 1) % n];\n    sum += (p2.lng - p1.lng) * (2 + Math.sin(p1.lat) + Math.sin(p2.lat));\n  }\n  return Math.abs((sum * R * R) / 2);\n}\n```\n\n这种方法避免了显式计算各顶点内角，实现更简洁，数值稳定性也更好。\n\n### 单位换算\n\nGIS 中面积单位多样，常用换算关系如下：\n\n1. 平方米 → 亩：`÷ 666.67`\n2. 平方米 → 公顷：`÷ 10000`\n3. 平方米 → 平方千米：`÷ 1000000`\n4. 平方米 → 英亩：`÷ 4046.86`\n\n> 其中\"亩\"是中国农业常用单位，1 亩约等于 666.67 平方米（15 亩 = 1 公顷）。\n\n### 应用场景\n\n- **土地测量**：根据宗地界址点计算地块面积，用于确权登记。\n- **农业估算**：测算农田、林地面积，辅助产量预估与补贴核算。\n- **城市规划**：统计地块、绿地、水体面积，支持用地分析。\n\n### 注意事项\n\n1. **顶点顺序**：顺时针与逆时针会导致面积符号相反，计算结果需取绝对值，但自交检测依赖符号，不可忽略。\n2. **自交多边形**：若多边形边段相交，球面梯形法的累加结果可能不等于视觉面积，需先做自交检测或拆分。\n3. **闭合处理**：首尾顶点不必相同，算法会自动闭合，但仍需保证至少 3 个顶点。\n\n如需在线计算多边形面积，可使用 [多边形面积计算工具](/tools/area-calculator/)，支持多种单位输出。"
  },
  {
    slug: "utm-coordinate-system",
    title: "UTM 投影坐标系统详解：带号、半球与转换公式",
    description: "UTM 分带规则、Snyder 正逆向公式、WGS84 经纬度与 UTM 互转原理。",
    date: "2026-07-31",
    category: "坐标转换",
    tags: ["UTM", "投影坐标", "Snyder", "WGS84"],
    toolSlug: "utm-converter",
    content: "## 什么是 UTM 投影坐标系统\n\nUTM（Universal Transverse Mercator，通用横轴墨卡托投影）是一种广泛应用于全球范围的平面坐标系统。它将地球表面沿经线方向划分为 **60 个投影带**，每个投影带覆盖 6° 经度宽度。与传统的墨卡托投影不同，UTM 采用横轴圆柱切割椭球的方式，使得每个投影带内的变形都控制在较小范围内，中央经线长度比仅为 0.9996。\n\n这种分带投影策略有效克服了高纬度地区面积变形过大的问题，是当前国际上使用最广泛的平面坐标系统之一。\n\n## 带号计算方法\n\nUTM 带号从西经 180° 起算，向东依次编号 1 至 60。给定一个经度，带号可通过以下公式计算：\n\n```text\nzone = floor((lon + 180) / 6) + 1\n```\n\n例如，北京经度约 116.4°，代入计算得到 `floor((116.4 + 180) / 6) + 1 = 50`，即北京位于第 50 带。中国领土辽阔，自西向东跨越 **第 43 至 53 带**，共计 11 个投影带，这也是国内测绘工作中需要特别关注的分带管理问题。\n\n每个投影带的中央经线计算公式为：\n\n```text\ncentral_meridian = zone * 6 - 183\n```\n\n## 北半球与南半球的处理\n\nUTM 坐标由东向偏移（Easting）和北向偏移（Northing）两部分组成。为了避免坐标出现负值，系统引入了伪偏移机制：\n\n- **东向偏移**：所有带统一加上 500,000 米的假东移，使中央经线东移量为 500,000 m\n- **北向偏移**：北半球北偏移基准为 0，南半球北偏移基准为 **10,000,000 米**\n\n这意味着在北半球，赤道处的 Northing 为 0，向北递增；而在南半球，赤道处的 Northing 为 10,000,000 m，向南递减。这种设计保证了全球范围内 Northing 始终为正值，便于数据处理与存储。\n\n## Snyder 正向转换公式\n\n经纬度到 UTM 坐标的正向转换遵循 Snyder 在《Map Projections - A Working Manual》中给出的公式。核心步骤如下：\n\n1. 根据参考椭球体参数计算偏心率平方 `e²` 和第二偏心率平方 `e'²`\n2. 计算子午线弧长，得到参考纬度处的弧长值\n3. 利用级数展开计算东向偏移和北向偏移\n\n其中，中央经线比例因子固定为 `k0 = 0.9996`，这是 UTM 区别于普通横轴墨卡托投影的关键参数。正向公式涉及以下中间变量：\n\n```text\nN = a / sqrt(1 - e² * sin²(φ))\nT = tan²(φ)\nC = e'² * cos²(φ)\nA = (λ - λ₀) * cos(φ)\nM = a * [(1 - e²/4 - 3e⁴/64 - ...) * φ\n        - (3e²/8 + 3e⁴/32 + ...) * sin(2φ)\n        + (15e⁴/256 + ...) * sin(4φ) - ...]\n```\n\n最终东向偏移和北向偏移由上述变量组合的级数表达式给出，精度可达毫米级。\n\n## Snyder 逆向转换公式\n\nUTM 坐标到经纬度的逆向转换需要先利用子午线弧长反算底点纬度（footpoint latitude），再通过级数反演得到原始经纬度。逆向公式同样由 Snyder 给出，可采用直接公式法或迭代法实现：\n\n- **直接公式法**：通过底点纬度及一系列级数系数直接计算，效率较高\n- **迭代法**：通过反复修正逼近真值，精度可控但计算量略大\n\n实际工程中多采用直接公式法，其计算结果与正向公式互逆，可保证往返转换的一致性。\n\n## WGS84 椭球参数\n\nUTM 坐标系统通常基于 **WGS84 参考椭球**，其主要参数如下：\n\n```text\n长半轴 a = 6378137.0 m\n扁率 f = 1 / 298.257223563\n短半轴 b = a * (1 - f) ≈ 6356752.3142 m\n偏心率平方 e² = 2f - f² ≈ 0.00669437999\n```\n\n这些参数是所有 UTM 转换计算的基础，不同椭球（如 CGCS2000、GRS80）参数略有差异，转换结果也会有所不同。\n\n## 应用场景\n\nUTM 坐标系统因其精度高、分带合理，被广泛应用于以下领域：\n\n- **地形图测绘**：国家基本比例尺地形图多采用 UTM 或高斯-克吕格投影\n- **工程测量**：大型工程项目的施工放样与控制测量\n- **军事导航**：北约及多国军队标准坐标系统，用于战术定位与导航\n- **科学研究**：地质调查、环境监测、遥感影像配准等领域\n\n> 需要注意的是，UTM 与我国常用的高斯-克吕格投影在分带方式和比例因子上存在差异，实际转换时需明确所用投影参数。\n\n如需进行 UTM 坐标与经纬度的相互转换，可使用 [UTM 坐标转换工具](/tools/utm-converter/)，该工具基于 Snyder 公式实现，支持自定义椭球参数与半球选择。"
  },
  {
    slug: "batch-coordinate-conversion",
    title: "批量坐标转换实战：CSV 数据处理技巧",
    description: "大量坐标数据批量转换的最佳实践，CSV 格式规范与常见问题。",
    date: "2026-07-31",
    category: "坐标转换",
    tags: ["批量转换", "CSV", "数据处理"],
    toolSlug: "batch-coordinate-converter",
    content: "## 批量坐标转换的需求场景\n\n在 GIS 工作中，我们经常需要处理大量坐标数据。典型的应用场景包括：\n\n- **数据整合**：将来自不同数据源的坐标统一到同一坐标系下，便于叠加分析\n- **位置数据分析**：对采集到的 GPS 轨迹、兴趣点数据进行坐标系转换后入库\n- **地图数据迁移**：将旧系统的地图数据迁移至新平台时，需要统一坐标基准\n\n由于国内特殊的坐标系环境，WGS84（真实 GPS 坐标）、GCJ02（国测局火星坐标）和 BD09（百度坐标）三者之间存在系统性偏移，批量转换成为日常工作中不可回避的环节。\n\n## CSV 格式规范\n\n批量转换工具以 CSV 作为标准输入格式，支持多种列名自动识别，降低数据预处理成本。常见的列名格式包括：\n\n```text\nlng,lat\nlon,lat\nlongitude,latitude\n经度,纬度\nlng,lat,name\n```\n\n工具会扫描表头，按优先级匹配经度列和纬度列。除了经纬度列之外，CSV 中的其他列（如名称、备注、时间戳等）会原样保留在输出结果中，确保数据完整性。\n\n## 转换流程\n\n整个批量转换的处理流程清晰明了：\n\n1. **解析 CSV**：读取文件内容，按行拆分并解析表头与数据行\n2. **识别经纬度列**：根据列名规则自动定位经度和纬度所在列\n3. **逐行转换**：对每一行数据执行选定的坐标转换算法\n4. **输出 CSV**：将转换后的坐标连同原始附加字段写入输出文件\n\n```text\n输入 CSV → 解析表头 → 定位列 → 转换坐标 → 拼装结果 → 输出 CSV\n```\n\n这一流程完全在浏览器端执行，无需文件上传，保障了数据的安全性。\n\n## 支持的转换方向\n\n工具支持三大坐标系之间的任意方向互转：\n\n- **WGS84 → GCJ02**：真实坐标转火星坐标，用于国内地图显示\n- **GCJ02 → WGS84**：火星坐标还原为真实坐标，用于 GPS 数据采集\n- **GCJ02 → BD09**：火星坐标转百度坐标\n- **BD09 → GCJ02**：百度坐标转火星坐标\n- **WGS84 → BD09** 与 **BD09 → WGS84**：通过 GCJ02 中转实现\n\n所有转换均基于公开的算法实现，精度满足日常应用需求。\n\n## 性能考量\n\n批量转换工具在设计上充分利用了浏览器端的计算能力：\n\n- **万级数据量**：10,000 条记录的转换在普通浏览器中仅需数秒即可完成\n- **零服务器开销**：所有计算在本地执行，不占用服务器资源\n- **内存优化**：采用流式处理，避免一次性加载全部数据导致内存溢出\n\n对于十万级以上的数据，建议分批处理或使用专业的桌面 GIS 软件。\n\n## 常见问题\n\n在实际使用中，用户常遇到以下几类问题：\n\n- **列名不匹配**：CSV 表头使用了非标准列名，导致无法自动识别。解决方法是在工具中手动指定经度和纬度列\n- **坐标顺序混淆**：部分数据源采用\"纬度,经度\"的顺序，与常见的\"经度,纬度\"相反。转换前务必确认列顺序，否则会导致坐标点偏移到错误位置\n- **无效数据行**：CSV 中存在空行、格式错误或非数值内容。工具会跳过无效行并在日志中标记，用户可据此修正源数据\n\n> 坐标顺序问题是批量转换中最常见的错误来源。建议在数据采集阶段统一采用\"经度在前、纬度在后\"的规范，从源头避免混淆。\n\n## 数据安全保障\n\n所有坐标转换计算均在用户浏览器端完成，CSV 文件不会被上传至任何服务器。这意味着：\n\n- 敏感位置数据不会离开本地设备\n- 无网络传输环节，杜绝数据泄露风险\n- 适合处理涉及隐私或商业机密的坐标数据\n\n如需体验批量坐标转换功能，请访问 [批量坐标转换工具](/tools/batch-coordinate-converter/)，上传 CSV 文件即可快速完成转换。"
  },
  {
    slug: "geojson-viewer-guide",
    title: "GeoJSON 格式详解与在线可视化指南",
    description: "GeoJSON 数据结构、几何类型、属性表，以及如何在线查看与验证。",
    date: "2026-07-31",
    category: "在线查看",
    tags: ["GeoJSON", "可视化", "属性表"],
    toolSlug: "geojson-viewer",
    content: "## GeoJSON 格式简介\n\nGeoJSON 是一种基于 JSON 的地理空间数据交换格式，于 2016 年正式成为 RFC 7946 标准。它以纯文本方式描述地理要素的几何形状与属性信息，具有结构清晰、易于解析、跨平台兼容的特点，已成为 Web 地图领域最主流的数据格式之一。\n\n无论是点状的兴趣点、线状的道路网络，还是面状的行政区划，GeoJSON 都能用统一的 JSON 结构来表达，非常适合在前后端之间传递地理数据。\n\n## 核心结构\n\nGeoJSON 的顶层结构通常是 FeatureCollection，它包含一个 Feature 数组。每个 Feature 代表一个地理要素，由 geometry（几何）和 properties（属性）两部分组成：\n\n```json\n{\n  \"type\": \"FeatureCollection\",\n  \"features\": [\n    {\n      \"type\": \"Feature\",\n      \"geometry\": {\n        \"type\": \"Point\",\n        \"coordinates\": [116.404, 39.915]\n      },\n      \"properties\": {\n        \"name\": \"天安门\",\n        \"city\": \"北京\"\n      }\n    }\n  ]\n}\n```\n\n这种嵌套结构清晰地分离了几何信息与业务属性，便于程序解析与处理。\n\n## 几何类型\n\nGeoJSON 支持以下七种几何类型，覆盖了常见的地理要素表达需求：\n\n1. **Point**（点）：单个坐标位置，如兴趣点、标注点\n2. **MultiPoint**（多点）：多个点坐标的集合\n3. **LineString**（线）：由两个或更多点组成的线段\n4. **MultiLineString**（多线）：多条线段的集合，如公交线路网\n5. **Polygon**（面）：封闭的多边形区域，首尾坐标必须一致\n6. **MultiPolygon**（多面）：多个多边形的集合，如群岛或飞地\n7. **GeometryCollection**（几何集合）：混合多种几何类型的组合\n\n其中，Polygon 和 MultiPolygon 支持洞（hole）的定义：外环表示边界，内环表示挖空区域，常用于表示带内部空隙的地块。\n\n## 坐标格式\n\nGeoJSON 中的坐标统一采用数组形式表示：\n\n- 二维坐标：`[经度, 纬度]`\n- 三维坐标：`[经度, 纬度, 高程]`\n\n> 注意，GeoJSON 规范明确规定坐标顺序为**经度在前、纬度在后**。这与部分传统 GIS 软件（如 Shapefile）的纬度在前习惯不同，在数据转换时需特别留意。\n\n不同几何类型的坐标嵌套层级如下：\n\n```text\nPoint:              [lng, lat]\nLineString:         [[lng, lat], [lng, lat], ...]\nPolygon:            [[[lng, lat], [lng, lat], ...]]\nMultiPolygon:       [[[[lng, lat], [lng, lat], ...]]]\n```\n\n层数组嵌套的深度反映了几何类型的复杂度，这是 GeoJSON 解析时需要正确处理的关键点。\n\n## properties 属性\n\n每个 Feature 的 properties 字段是一个 JSON 对象，用于存储与该要素关联的自定义属性数据。属性值可以是字符串、数字、布尔值甚至嵌套对象，完全由数据生产者定义：\n\n```json\n\"properties\": {\n  \"name\": \"北京市\",\n  \"population\": 21710000,\n  \"area_code\": \"010\",\n  \"is_capital\": true\n}\n```\n\nproperties 的灵活性使 GeoJSON 既能承载几何信息，又能携带丰富的业务数据，这也是它广受欢迎的重要原因之一。\n\n## 在线可视化原理\n\nGeoJSON 在线查看器的可视化流程通常包含以下几个步骤：\n\n1. **解析 GeoJSON**：校验 JSON 格式合法性，解析出 FeatureCollection 结构\n2. **提取几何**：遍历每个 Feature，根据 geometry.type 获取对应的坐标数据\n3. **地图渲染**：将几何要素绘制到地图底图上，不同类型采用不同样式\n4. **生成属性表**：汇总所有 Feature 的 properties，以表格形式展示\n\n渲染时，Point 通常以圆点或图标表示，LineString 以线条绘制，Polygon 以半透明填充加边界线呈现。通过不同颜色和样式区分各类要素，使数据直观可读。\n\n## 常见问题\n\n使用 GeoJSON 时，以下几类问题较为常见：\n\n- **坐标系偏移**：GeoJSON 默认使用 WGS84 坐标系，若数据实际为 GCJ02 或 BD09，直接叠加到 WGS84 底图上会出现偏移。解决方案是先进行坐标转换再渲染\n- **几何无效**：多边形未闭合（首尾坐标不一致）、坐标数组嵌套层级错误等，会导致渲染异常或解析失败\n- **JSON 格式错误**：多余的逗号、缺少引号、中文标点混入等，都会使 JSON 解析器报错。建议使用 JSON 校验工具预先检查\n\n> 在国内使用 GeoJSON 时，坐标系偏移是最容易被忽视的问题。务必明确数据的坐标基准，必要时进行 WGS84 与 GCJ02 的转换。\n\n如需在线查看和验证 GeoJSON 数据，可以使用 [GeoJSON 在线查看器](/tools/geojson-viewer/)，支持几何渲染与属性表展示，帮助您快速检查数据质量。"
  },
  {
    slug: "shapefile-online-viewer",
    title: "Shapefile 文件结构解析与在线查看",
    description: "Shapefile 的 .shp/.dbf/.shx 文件关系，浏览器端解析原理，导出 GeoJSON。",
    date: "2026-07-31",
    category: "在线查看",
    tags: ["Shapefile", "SHP", "DBF", "GeoJSON"],
    toolSlug: "shapefile-viewer",
    content: "## Shapefile 文件结构解析与在线查看\n\nShapefile 是由 ESRI（Environmental Systems Research Institute）开发的一种矢量地理数据格式，广泛应用于 GIS 领域。许多开发者初次接触时容易产生一个误解：认为 Shapefile 就是单个 `.shp` 文件。实际上，一个完整的 Shapefile 是由多个文件组成的文件集合，这些文件共享相同的主文件名，但扩展名不同。\n\n### 核心文件组成\n\n一个标准的 Shapefile 至少包含以下三个核心文件，缺一不可：\n\n- `.shp` —— 存储几何数据\n- `.dbf` —— 存储属性数据\n- `.shx` —— 存储空间索引\n\n此外，常见的可选文件还包括 `.prj`（投影信息）、`.cpg`（编码声明）等。\n\n### .shp 文件：几何数据\n\n`.shp` 文件以二进制格式存储几何要素的坐标数据，是 Shapefile 的核心。它支持三种基本几何类型：\n\n- **点（Point）**：单个坐标对，如兴趣点位置\n- **线（LineString/PolyLine）**：有序坐标序列，如道路、河流\n- **面（Polygon）**：闭合环坐标，如行政区划、地块边界\n\n文件内部通过文件头（File Header）记录几何类型、边界范围等元信息，随后以记录（Record）为单位逐一存储每个要素的几何数据。\n\n### .dbf 文件：属性数据\n\n`.dbf` 文件采用 dBASE 表格式存储属性数据，其结构类似一张数据库表。每行对应一个几何要素，每列代表一个属性字段。例如，一个省级行政区划 Shapefile 的 `.dbf` 可能包含 `名称`、`人口`、`面积` 等字段。\n\n> 需要注意的是，dBASE 格式存在字段名长度限制（通常为 10 个字符），且日期字段以 `YYYYMMDD` 字符串形式存储。\n\n### .shx 文件：空间索引\n\n`.shx` 文件是几何记录的偏移索引，本质上是一个定长记录的索引表。它记录了每个要素在 `.shp` 文件中的起始偏移量和内容长度，使得程序可以快速定位到特定要素，而无需从头遍历整个 `.shp` 文件。\n\n### 浏览器端解析\n\n得益于 JavaScript 生态的发展，现在可以直接在浏览器中解析 Shapefile。常用的方案是使用 `shpjs` 库，它支持以下两种输入方式：\n\n1. 分别上传 `.shp` 和 `.dbf` 文件进行解析\n2. 直接解析 `.zip` 打包文件（推荐，避免文件遗漏）\n\n```javascript\nimport shp from 'shpjs';\n\n// 解析 zip 打包的 Shapefile\nconst geojson = await shp(zipBuffer);\nconsole.log(geojson); // GeoJSON FeatureCollection\n```\n\n### 转换为 GeoJSON\n\n`shpjs` 解析后会自动将结果转换为 GeoJSON 的 `FeatureCollection` 结构。每个几何要素变为一个 `Feature`，`.dbf` 中的属性自动映射到 `Feature.properties`，方便后续在 Leaflet、Mapbox 等地图库中直接渲染。\n\n### 注意事项\n\n在实际使用中，有几个常见问题需要特别关注：\n\n- **文件编码**：中文属性常出现乱码。旧版 Shapefile 多使用 GBK 编码，而 GeoJSON 标准要求 UTF-8。解析时需注意编码转换，`.cpg` 文件可声明所用编码。\n- **多部件几何**：一个面要素可能由多个独立环组成（如岛屿群），解析后对应 GeoJSON 的 `MultiPolygon` 类型。\n- **空几何处理**：某些要素可能存在空几何，需在转换时做容错处理，避免渲染异常。\n- **文件完整性**：缺少 `.shx` 或 `.dbf` 会导致解析失败，建议以 `.zip` 形式打包传输所有相关文件。\n\n### 在线查看工具\n\n如果你想快速查看 Shapefile 的内容而无需安装桌面 GIS 软件，可以使用在线工具直接解析并在地图上可视化。访问 [Shapefile 在线查看工具](/tools/shapefile-viewer/)，上传 `.zip` 文件即可自动解析并展示几何图形与属性表。"
  },
  {
    slug: "kml-to-geojson-guide",
    title: "KML 文件解析与 GeoJSON 转换完全指南",
    description: "KML 文件结构、Placemark 几何类型、转换为 GeoJSON 的流程与注意事项。",
    date: "2026-07-31",
    category: "格式转换",
    tags: ["KML", "GeoJSON", "谷歌地球", "格式转换"],
    toolSlug: "kml-to-geojson",
    content: "## KML 文件解析与 GeoJSON 转换完全指南\n\nKML（Keyhole Markup Language）是 Google Earth 使用的基于 XML 的地理数据标记语言。它最初由 Keyhole 公司开发，后被 Google 收购并成为 OGC 国际标准。KML 不仅可以描述地理要素的几何形状，还能携带丰富的样式、描述和元数据信息，在地理信息可视化领域应用广泛。\n\n### KML 文件结构\n\nKML 基于 XML 语法，根元素为 `<kml>`，其内部通常包含一个 `<Document>` 或 `<Folder>` 作为容器。一个典型的 KML 文件结构如下：\n\n```xml\n<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<kml xmlns=\"http://www.opengis.net/kml/2.2\">\n  <Document>\n    <Folder>\n      <Placemark>\n        <name>示例点</name>\n        <description>这是一个示例</description>\n        <Point>\n          <coordinates>116.40,39.90,0</coordinates>\n        </Point>\n      </Placemark>\n    </Folder>\n  </Document>\n</kml>\n```\n\n### 核心要素：Placemark\n\n`<Placemark>` 是 KML 中最核心的要素单元，每个 Placemark 代表一个地理要素。它通常包含以下内容：\n\n- **name**：要素名称\n- **description**：要素描述，支持 HTML 内容\n- **styleUrl**：引用的样式定义\n- **geometry**：几何信息，如 Point、LineString、Polygon 等\n\n### 几何类型\n\nKML 支持多种几何类型，与 GeoJSON 基本可以一一对应：\n\n- `Point` —— 对应 GeoJSON 的 `Point`\n- `LineString` —— 对应 GeoJSON 的 `LineString`\n- `Polygon` —— 对应 GeoJSON 的 `Polygon`\n- `MultiGeometry` —— 对应 GeoJSON 的 `MultiPoint`、`MultiLineString` 或 `MultiPolygon`\n\n需要注意的是，KML 中的坐标格式为 `经度,纬度,高程`，三者以逗号分隔，而 GeoJSON 的坐标为 `[经度, 纬度]` 数组形式，转换时需做格式调整。\n\n### 转换原理\n\nKML 转 GeoJSON 的核心流程如下：\n\n1. 使用 `DOMParser` 将 KML 字符串解析为 XML DOM 树\n2. 遍历 DOM 树，提取所有 `<Placemark>` 节点\n3. 解析每个 Placemark 的几何类型和坐标数据\n4. 将 name、description 等子元素转为 Feature 的 properties\n5. 组装为 GeoJSON `FeatureCollection` 输出\n\n```javascript\nconst parser = new DOMParser();\nconst dom = parser.parseFromString(kmlString, 'text/xml');\n// 遍历 Placemark 节点并转换为 GeoJSON Feature\n```\n\n### 使用 @tmcw/togeojson 库\n\n手动实现 KML 解析较为繁琐，推荐使用 `@tmcw/togeojson` 库。这是一个轻量级、无依赖的库，专门用于将 KML 和 GPX 转换为 GeoJSON：\n\n```javascript\nimport { kml } from '@tmcw/togeojson';\nimport { DOMParser } from 'xmldom';\n\nconst dom = new DOMParser().parseFromString(kmlString, 'text/xml');\nconst geojson = kml(dom);\n```\n\n该库会自动处理几何类型映射、坐标格式转换和属性提取，开发者无需关心底层 XML 解析细节。\n\n### 属性保留\n\n转换过程中，Placemark 的非几何子元素会被保留到 GeoJSON Feature 的 `properties` 中。常见的保留字段包括：\n\n- `name` —— 要素名称\n- `description` —— 描述信息\n- `styleUrl` —— 样式引用路径\n- `ExtendedData` —— 扩展自定义数据\n\n### 常见问题\n\n- **样式信息丢失**：KML 的 `<Style>` 定义了颜色、图标、线宽等样式，而 GeoJSON 本身不含样式信息。转换后样式会丢失，需在前端渲染时单独处理。\n- **网络链接（NetworkLink）**：`<NetworkLink>` 用于引用外部 KML 资源，转换时无法自动加载远程内容，需手动获取后再合并。\n- **地面叠加层（GroundOverlay）**：`<GroundOverlay>` 表示叠加在地图上的图像，并非矢量几何，转 GeoJSON 时通常被忽略。\n- **文件夹层级**：KML 的 `<Folder>` 嵌套结构在 GeoJSON 中以扁平的 Feature 数组呈现，层级关系会以属性形式保留。\n\n### 转换工具\n\n如果你需要将 KML 文件快速转换为 GeoJSON，可以使用 [KML 转 GeoJSON 工具](/tools/kml-to-geojson/)，上传文件后即可在浏览器端完成转换，数据不会上传到服务器，安全可靠。"
  },
  {
    slug: "gpx-track-to-geojson",
    title: "GPX 轨迹文件解析与 GeoJSON 转换",
    description: "GPX 文件中的轨迹(trk)与路点(wpt)，转换为 GeoJSON LineString 的方法。",
    date: "2026-07-31",
    category: "格式转换",
    tags: ["GPX", "轨迹", "GeoJSON", "LineString"],
    toolSlug: "gpx-to-geojson",
    content: "## GPX 轨迹文件解析与 GeoJSON 转换\n\nGPX（GPS Exchange Format）是一种基于 XML 的 GPS 数据交换格式，用于描述轨迹、路由和路点信息。它是 GPS 设备和户外运动应用（如 Strava、Garmin Connect）之间交换数据的标准格式，具有结构简单、兼容性强的特点。\n\n### GPX 三种核心数据类型\n\nGPX 文件中包含三种核心数据类型，分别对应不同的使用场景：\n\n#### wpt（waypoint）—— 路点\n\n`wpt` 表示单个路点，包含一个独立的坐标点，常用于标记兴趣点、补给站或地标。每个 `wpt` 可以附带名称、描述、高程、时间等元数据。转换后对应 GeoJSON 的 `Point` 几何类型。\n\n#### rte（route）—— 路由\n\n`rte` 表示一条路由，由有序的 `rtept`（路由点）序列组成。路由是计划路线，描述的是\"打算走\"的路径，而非实际走过的轨迹。转换后对应 GeoJSON 的 `LineString` 几何类型。\n\n#### trk（track）—— 轨迹\n\n`trk` 表示一条轨迹，是 GPS 设备实际记录的运动路径。一条轨迹可以包含一个或多个 `trkseg`（轨迹段），每个 `trkseg` 由一系列 `trkpt`（轨迹点）组成。\n\n- 单个 `trkseg` 时，转换为 GeoJSON 的 `LineString`\n- 多个 `trkseg` 时，转换为 GeoJSON 的 `MultiLineString`\n\n> 轨迹和路由的关键区别在于：路由是规划出来的，轨迹是实际记录的。轨迹点通常包含更密集的坐标和时间戳信息。\n\n### GPX 文件结构示例\n\n```xml\n<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<gpx version=\"1.1\" creator=\"GPS Device\">\n  <wpt lat=\"39.90\" lon=\"116.40\">\n    <name>起点</name>\n    <ele>50.0</ele>\n  </wpt>\n  <trk>\n    <name>晨跑轨迹</name>\n    <trkseg>\n      <trkpt lat=\"39.901\" lon=\"116.401\">\n        <ele>52.3</ele>\n        <time>2024-01-01T08:00:00Z</time>\n      </trkpt>\n      <trkpt lat=\"39.902\" lon=\"116.402\">\n        <ele>53.1</ele>\n        <time>2024-01-01T08:00:30Z</time>\n      </trkpt>\n    </trkseg>\n  </trk>\n</gpx>\n```\n\n### 转换原理\n\nGPX 转 GeoJSON 的核心流程如下：\n\n1. 使用 `DOMParser` 将 GPX XML 字符串解析为 DOM 树\n2. 提取所有 `wpt`、`rte`、`trk` 节点\n3. 分别按数据类型提取坐标点，构建对应的 GeoJSON 几何\n4. 将 `name`、`time`、`ele` 等元数据保留到 Feature 的 properties\n5. 组装为 GeoJSON `FeatureCollection` 输出\n\n需要注意的是，GPX 坐标以 `lat` 和 `lon` 属性形式存在，而 GeoJSON 坐标为 `[lon, lat]` 数组，转换时经纬度顺序需要调换。\n\n### 使用 @tmcw/togeojson 库\n\n`@tmcw/togeojson` 库同样支持 GPX 格式的转换，使用方式与 KML 类似：\n\n```javascript\nimport { gpx } from '@tmcw/togeojson';\nimport { DOMParser } from 'xmldom';\n\nconst dom = new DOMParser().parseFromString(gpxString, 'text/xml');\nconst geojson = gpx(dom);\n```\n\n该库会自动识别 `wpt`、`rte`、`trk` 三种类型并分别转换，每个要素的元数据（时间、高程等）会保留在 properties 中，方便后续分析。\n\n### 属性保留\n\nGPX 转换后，以下元数据通常会保留在 Feature 的 properties 中：\n\n- **time**：坐标点记录的时间戳，可用于绘制时间-距离曲线\n- **ele（elevation）**：高程数据，可用于生成海拔剖面图\n- **name**：路点或轨迹的名称\n- **desc**：描述信息\n\n部分 GPX 文件还包含速度（speed）、心率等扩展数据，位于 `<extensions>` 节点中，需特殊处理才能提取。\n\n### 应用场景\n\nGPX 轨迹数据在实际中有广泛的应用：\n\n- **运动轨迹分析**：跑步、骑行轨迹的距离、配速、海拔分析\n- **旅行路线记录**：记录旅行路径并在地图上回放展示\n- **户外活动可视化**：徒步、登山轨迹的三维展示\n- **轨迹数据处理**：批量转换后导入 GIS 系统进行空间分析\n\n### 转换工具\n\n如果你需要将 GPX 轨迹文件转换为 GeoJSON 格式，可以使用 [GPX 转 GeoJSON 工具](/tools/gpx-to-geojson/)，在浏览器端即可完成转换，支持轨迹、路由和路点的完整解析。"
  },
  {
    slug: "wkt-geojson-conversion",
    title: "WKT (Well-Known Text) 格式详解与 GeoJSON 互转",
    description: "WKT 语法规则、支持的几何类型，以及与 GeoJSON 双向转换的实现。",
    date: "2026-07-31",
    category: "格式转换",
    tags: ["WKT", "Well-Known Text", "GeoJSON", "格式转换"],
    toolSlug: "wkt-converter",
    content: "## 什么是 WKT\n\nWKT（Well-Known Text，熟知文本）是由 OGC（开放地理空间信息联盟）制定的一种几何对象文本表示标准。它以纯文本形式描述矢量几何，具有可读性强、跨平台兼容、易于在数据库和 Web 服务之间传输的特点。WKT 广泛应用于 PostGIS、SpatiaLite 等空间数据库，以及 WFS、WMS 等 OGC Web 服务中，是地理空间数据交换的基础格式之一。\n\n## 支持的几何类型及语法\n\nWKT 支持完整的 OGC 几何模型，涵盖简单几何与集合类型：\n\n### 点类型\n\n- **POINT**：单点，语法为 `POINT(x y)`\n- **MULTIPOINT**：多点，语法为 `MULTIPOINT((x y), (x y))`\n\n### 线类型\n\n- **LINESTRING**：折线，由有序点序列组成：`LINESTRING(x y, x y, ...)`\n- **MULTILINESTRING**：多折线：`MULTILINESTRING((x y, x y), (x y, x y))`\n\n### 面类型\n\n- **POLYGON**：多边形，外环在前、内环（洞）在后，首尾坐标需闭合：`POLYGON((x y, x y, x y, x y))`\n- **MULTIPOLYGON**：多多边形：`MULTIPOLYGON(((x y, ...)), ((x y, ...)))`\n\n### 几何集合\n\n- **GEOMETRYCOLLECTION**：可混合包含不同几何类型：`GEOMETRYCOLLECTION(POINT(...), LINESTRING(...))`\n\n## WKT 与 GeoJSON 的区别\n\n虽然两者都用于描述几何数据，但在格式和约定上存在显著差异：\n\n- **坐标顺序**：WKT 写作 `(x y)`，即 `(经度 纬度)`；GeoJSON 使用 `[经度, 纬度]` 数组表示。\n- **数据结构**：WKT 是纯文本字符串；GeoJSON 是结构化的 JSON 对象。\n- **存储方式**：WKT 适合数据库存储与 SQL 查询；GeoJSON 适合 Web 传输与前端渲染。\n\n## 转换原理\n\n将 WKT 转换为 GeoJSON 的核心流程包括三个步骤：\n\n1. **词法分析**：将 WKT 文本拆解为类型关键字、括号、坐标数字等 Token。\n2. **构建几何对象**：依据 Token 流递归构建内存中的几何对象树。\n3. **序列化**：将几何对象按 GeoJSON 规范序列化为 JSON 输出。\n\n逆向转换（GeoJSON 转 WKT）则按相反方向执行，将 JSON 结构重新拼接为 WKT 文本。\n\n## 自研解析器的优势\n\n本工具内置自研 WKT 解析器，具有以下优势：\n\n- **零第三方依赖**：完全自行控制解析逻辑，避免引入庞大的依赖库。\n- **完全可控**：可针对业务场景定制解析规则与异常处理。\n- **轻量高效**：仅包含必要逻辑，体积小、执行快。\n\n## 应用场景\n\n- **空间数据库查询**：在 PostGIS 中使用 `ST_GeomFromText()` 将 WKT 转为几何对象，进行空间查询与分析。\n- **WFS 服务**：Web Feature Service 常以 WKT 表示查询过滤条件中的几何范围。\n- **几何数据交换**：在不同 GIS 系统之间以文本形式交换几何数据，保证可读性与兼容性。\n\n> 提示：进行 WKT 与 GeoJSON 互转时，请务必留意坐标顺序，避免经纬度颠倒导致几何位置错误。\n\n如果你需要在线进行 WKT 与 GeoJSON 的互转，可以使用我们的 [WKT 转换工具](/tools/wkt-converter/)，支持上述所有几何类型，实时解析与转换。"
  },
  {
    slug: "topojson-to-geojson-guide",
    title: "TopoJSON 与 GeoJSON 的区别与转换",
    description: "TopoJSON 的拓扑编码原理、arc 共享机制，以及转换为 GeoJSON 的方法。",
    date: "2026-07-31",
    category: "格式转换",
    tags: ["TopoJSON", "GeoJSON", "拓扑", "格式转换"],
    toolSlug: "topojson-to-geojson",
    content: "## TopoJSON 是什么\n\nTopoJSON 是 GeoJSON 的一种扩展编码格式，由 Mike Bostock（D3.js 作者）提出。与 GeoJSON 直接存储每个几何的完整坐标不同，TopoJSON 编码的是几何对象之间的**拓扑关系**——通过提取共享弧段（arcs）来消除重复数据，从而显著减小文件体积。\n\n## TopoJSON 与 GeoJSON 的核心区别\n\n理解两者的差异，关键在于\"独立存储\"与\"共享引用\"两种思路：\n\n- **GeoJSON**：每个 Feature 独立存储完整坐标，相邻要素的共享边界会被重复存储，产生冗余。\n- **TopoJSON**：先提取所有不重复的弧段（arcs），几何对象通过引用弧段索引来构建，从而消除冗余。\n\n例如两个相邻的行政区域，其公共边界在 GeoJSON 中被存储两遍，而在 TopoJSON 中仅存储一次，两个多边形各自引用同一段弧。\n\n## TopoJSON 的数据结构\n\nTopoJSON 的顶层结构包含三个核心部分：\n\n### arcs（弧段数组）\n\n存储所有去重后的弧段坐标。每个弧段是一组有序坐标点序列，是构建几何的基础单元。\n\n### objects（几何对象）\n\n存储实际的 FeatureCollection 或 Geometry。几何通过弧段索引引用 arcs，而非直接存储坐标。\n\n### transform（量化参数）\n\n包含 `scale`（缩放系数）和 `translate`（平移偏移），用于将整数坐标反量化回原始浮点坐标。\n\n## 量化压缩\n\nTopoJSON 的体积优势除了来自弧段共享，还来自**坐标量化**：\n\n1. 使用 transform 对坐标进行整数量化，将浮点坐标转为整数。\n2. 采用 Δ-encoding（增量编码），存储相邻坐标的差值而非绝对值。\n\n转换回 GeoJSON 时，需要先进行**反量化**：将整数增量累加，再乘以 scale 并加上 translate，恢复原始坐标。\n\n## 转换原理\n\n将 TopoJSON 转为 GeoJSON 的关键，是将弧段引用展开为完整坐标。本工具使用 `topojson-client` 库的 `feature()` 函数完成这一过程：\n\n1. 读取 TopoJSON 中的 objects 与 arcs。\n2. 对每个几何对象，依据其引用的弧段索引，从 arcs 中取出对应坐标。\n3. 按几何类型正确拼接坐标（注意弧段方向与切割）。\n4. 反量化得到真实坐标。\n5. 组装为标准 GeoJSON FeatureCollection。\n\n## 文件体积优势\n\n得益于弧段共享与量化压缩，TopoJSON 的文件体积通常比对应的 GeoJSON **小 70-80%**，这使得它非常适合在带宽有限的 Web 环境中传输。\n\n## 应用场景\n\n- **D3.js 数据可视化**：D3 生态原生支持 TopoJSON，是行政边界可视化的首选格式。\n- **行政边界数据**：如世界地图、国家行政区划等共享边界密集的场景。\n- **Web 地图传输优化**：通过减小体积提升地图数据加载速度。\n\n> 提示：TopoJSON 转 GeoJSON 是有损还原的反过程。由于量化会损失部分精度，转换后的坐标与原始数据可能存在微小偏差，请根据精度需求评估 transform 的量化位数。\n\n如需将 TopoJSON 转换为 GeoJSON，可以使用我们的 [TopoJSON 转 GeoJSON 工具](/tools/topojson-to-geojson/)，在线快速完成转换。"
  },
  {
    slug: "csv-to-geojson-tutorial",
    title: "CSV 坐标数据转 GeoJSON 实用教程",
    description: "从 CSV 表格到 GeoJSON Point 要素的转换流程，列名自动检测与属性保留。",
    date: "2026-07-31",
    category: "格式转换",
    tags: ["CSV", "GeoJSON", "Point", "数据转换"],
    toolSlug: "csv-to-geojson",
    content: "## 为什么需要 CSV 转 GeoJSON\n\nCSV（逗号分隔值）是最常见的数据交换格式，几乎所有表格软件和数据库都能导出 CSV。然而 CSV 本身没有地理空间结构，它只是平铺的行列数据。要让 CSV 中的坐标数据在地图上显示，需要将其转为 GeoJSON 这种 Web GIS 通用的矢量格式。\n\n## 转换目标\n\n转换的核心目标是：将 CSV 中的经纬度两列提取出来，转为 GeoJSON 的 Point Feature，同时将其余列作为属性（properties）保留下来。\n\n## 经纬度列自动检测\n\n不同数据源对经纬度列的命名五花八门。本工具支持自动检测以下常见列名：\n\n### 经度列\n\n- 英文：`lng`、`lon`、`longitude`\n- 中文：`经度`\n- 坐标系：`x`\n\n### 纬度列\n\n- 英文：`lat`、`latitude`\n- 中文：`纬度`\n- 坐标系：`y`\n\n工具会按优先级匹配这些列名，无需手动指定。\n\n## 转换流程\n\n完整转换分为以下几个步骤：\n\n1. **解析 CSV**：读取文件内容，按行拆分，解析表头与数据行。\n2. **检测经纬度列**：根据列名自动定位经度列与纬度列。\n3. **逐行生成 Point Feature**：将每行的经纬度转为 Point 几何。\n4. **保留属性**：将除经纬度外的其余列作为 properties。\n5. **组装 FeatureCollection**：将所有 Feature 包装为 FeatureCollection 输出。\n\n## CSV 解析注意事项\n\nCSV 看似简单，实际解析时有不少坑：\n\n- **逗号分隔**：默认以逗号分隔列，但部分数据使用分号或制表符。\n- **引号包裹**：含逗号或换行的字段需用双引号包裹，解析时要正确处理引号转义。\n- **编码问题**：中文 CSV 常带 UTF-8 BOM 头，需识别并去除，否则首列名可能包含隐藏字符。\n- **换行符**：Windows 使用 `\\r\\n`，Unix 使用 `\\n`，需统一处理，避免产生空行。\n\n## 输出格式示例\n\n假设 CSV 含有 `name,lng,lat` 三列，转换后每行对应的 GeoJSON Feature 如下：\n\n```json\n{\n  \"type\": \"Feature\",\n  \"geometry\": {\n    \"type\": \"Point\",\n    \"coordinates\": [lng, lat]\n  },\n  \"properties\": {\n    \"name\": \"...\"\n  }\n}\n```\n\n所有 Feature 最终组装为 FeatureCollection：\n\n```json\n{\n  \"type\": \"FeatureCollection\",\n  \"features\": []\n}\n```\n\n> 提示：务必确认经度在前、纬度在后（`[经度, 纬度]`）。GeoJSON 规范要求 Point 的坐标顺序为 [longitude, latitude]，顺序错误会导致点出现在错误位置。\n\n## 应用场景\n\n- **地址数据可视化**：将含经纬度的地址清单转为地图可读的点位。\n- **采样点分布**：环境监测、地质采样等点位数据的地图展示。\n- **设备位置数据**：物联网设备、车辆轨迹点的位置导入地图。\n\n如果你需要将 CSV 坐标数据转为 GeoJSON，可以使用我们的 [CSV 转 GeoJSON 工具](/tools/csv-to-geojson/)，支持自动检测经纬度列、在线快速转换。"
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
