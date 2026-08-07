// 十进制经纬度 与 度分秒（DMS）互转

export type DMS = {
  d: number;
  m: number;
  s: number;
  hemi: "N" | "S" | "E" | "W";
};

/** 十进制 -> 度分秒。isLat=true 表示纬度（半球 N/S），否则经度（E/W） */
export function toDMS(decimal: number, isLat: boolean): DMS {
  const hemi = isLat ? (decimal >= 0 ? "N" : "S") : decimal >= 0 ? "E" : "W";
  const abs = Math.abs(decimal);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = (mFloat - m) * 60;
  // 规避浮点误差导致的 60 进位
  const sRounded = Math.round(s * 1000) / 1000;
  return { d, m, s: sRounded, hemi };
}

/** 度分秒 -> 十进制 */
export function fromDMS(d: number, m: number, s: number, negative: boolean): number {
  const val = Math.abs(d) + Math.abs(m) / 60 + Math.abs(s) / 3600;
  return negative ? -val : val;
}

/** 格式化为字符串，如 116°23'27.41"E */
export function formatDMS(dms: DMS): string {
  const sStr = dms.s % 1 === 0 ? dms.s.toFixed(0) : dms.s.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${dms.d}°${dms.m}'${sStr}"${dms.hemi}`;
}

/** 保留指定小数位的十进制字符串 */
export function formatDecimal(n: number, digits = 6): string {
  return n.toFixed(digits);
}
