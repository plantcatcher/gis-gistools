// 投影坐标转换（基于 proj4）
// 支持：WGS84 ⇄ Web Mercator(EPSG:3857)、WGS84 ⇄ 高斯-克吕格(CGCS2000)、七参数基准变换
import proj4 from "proj4";

proj4.defs(
  "EPSG:4326",
  "+proj=longlat +datum=WGS84 +no_defs"
);
proj4.defs(
  "EPSG:3857",
  "+proj=merc +a=6378137 +b=6378137 +lat_ts=0 +lon_0=0 +x_0=0 +y_0=0 +k=1 +x_skew=0 +y_skew=0 +units=m +nadgrids=@null +wktext +no_defs"
);

export type GkBand = "3" | "6";

/** 高斯-克吕格投影定义（CGCS2000 / GRS80 椭球，3° 或 6° 分带） */
export function gkDef(band: GkBand, zone: number): string {
  const lon0 = band === "3" ? 3 * zone : 6 * zone - 3;
  return `+proj=tmerc +lat_0=0 +lon_0=${lon0} +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +units=m +no_defs`;
}

export function gkName(band: GkBand, zone: number, lang: "zh" | "en" = "zh"): string {
  const lon0 = band === "3" ? 3 * zone : 6 * zone - 3;
  if (lang === "en") return `CGCS2000 / Gauss-Krüger ${band}° zone ${zone} (central meridian ${lon0}°E)`;
  return `CGCS2000 / 高斯-克吕格 ${band}°带 第${zone}带 (中央经线 ${lon0}°E)`;
}

/** WGS84 经纬度 → Web Mercator（米） */
export function wgs84ToMercator(lng: number, lat: number): [number, number] {
  return proj4("EPSG:4326", "EPSG:3857", [lng, lat]) as [number, number];
}

/** Web Mercator（米） → WGS84 经纬度 */
export function mercatorToWgs84(x: number, y: number): [number, number] {
  return proj4("EPSG:3857", "EPSG:4326", [x, y]) as [number, number];
}

/** WGS84 经纬度 → 高斯-克吕格（米） */
export function gkForward(
  lng: number,
  lat: number,
  band: GkBand,
  zone: number,
  lang: "zh" | "en" = "zh"
): { x: number; y: number; name: string } {
  const def = gkDef(band, zone);
  const code = `GK-${band}-${zone}`;
  if (!proj4.defs(code)) proj4.defs(code, def);
  const [x, y] = proj4("EPSG:4326", code, [lng, lat]) as [number, number];
  return { x, y, name: gkName(band, zone, lang) };
}

/** 高斯-克吕格（米） → WGS84 经纬度 */
export function gkInverse(
  x: number,
  y: number,
  band: GkBand,
  zone: number
): [number, number] {
  const code = `GK-${band}-${zone}`;
  if (!proj4.defs(code)) proj4.defs(code, gkDef(band, zone));
  return proj4(code, "EPSG:4326", [x, y]) as [number, number];
}

/* ───────── 七参数基准变换（布尔莎模型，位置矢量约定） ───────── */

export type DatumParams = {
  dx: number; // 平移 X（米）
  dy: number; // 平移 Y（米）
  dz: number; // 平移 Z（米）
  rx: number; // 旋转 X（角秒）
  ry: number; // 旋转 Y（角秒）
  rz: number; // 旋转 Z（角秒）
  scale: number; // 尺度（ppm，百万分比）
};

export const DATUM_PRESETS: Record<string, DatumParams> = {
  CGCS2000_to_WGS84: { dx: 0, dy: 0, dz: 0, rx: 0, ry: 0, rz: 0, scale: 0 },
  Beijing1954_to_WGS84: { dx: -7, dy: -113, dz: -41, rx: 0, ry: 0, rz: 0, scale: 0 },
  Xian1980_to_WGS84: { dx: -7.4, dy: -123.5, dz: -45.9, rx: 0, ry: 0, rz: 0, scale: 0 },
};

const A = 6378137.0; // WGS84 长半轴
const F = 1 / 298.257223563; // WGS84 扁率
const E2 = F * (2 - F);
const SEC2RAD = Math.PI / (180 * 3600);

function geodeticToEcef(lng: number, lat: number, h: number): [number, number, number] {
  const la = (lat * Math.PI) / 180;
  const lo = (lng * Math.PI) / 180;
  const n = A / Math.sqrt(1 - E2 * Math.sin(la) ** 2);
  const x = (n + h) * Math.cos(la) * Math.cos(lo);
  const y = (n + h) * Math.cos(la) * Math.sin(lo);
  const z = (n * (1 - E2) + h) * Math.sin(la);
  return [x, y, z];
}

function ecefToGeodetic(x: number, y: number, z: number): [number, number, number] {
  const lon = Math.atan2(y, x);
  const p = Math.sqrt(x * x + y * y);
  let lat = Math.atan2(z, p * (1 - E2));
  for (let i = 0; i < 10; i++) {
    const n = A / Math.sqrt(1 - E2 * Math.sin(lat) ** 2);
    lat = Math.atan2(z + E2 * n * Math.sin(lat), p);
  }
  const n = A / Math.sqrt(1 - E2 * Math.sin(lat) ** 2);
  const h = p / Math.cos(lat) - n;
  return [(lon * 180) / Math.PI, (lat * 180) / Math.PI, h];
}

/** 七参数基准变换：源基准经纬度 → 目标基准经纬度（h 默认 0） */
export function datumTransform(
  lng: number,
  lat: number,
  p: DatumParams,
  h = 0
): { lng: number; lat: number; h: number } {
  const [X, Y, Z] = geodeticToEcef(lng, lat, h);
  const m = 1 + p.scale * 1e-6;
  const rx = p.rx * SEC2RAD;
  const ry = p.ry * SEC2RAD;
  const rz = p.rz * SEC2RAD;
  const Xt = p.dx + m * (X + rz * Y - ry * Z);
  const Yt = p.dy + m * (-rz * X + Y + rx * Z);
  const Zt = p.dz + m * (ry * X - rx * Y + Z);
  const [olng, olat, oh] = ecefToGeodetic(Xt, Yt, Zt);
  return { lng: olng, lat: olat, h: oh };
}
