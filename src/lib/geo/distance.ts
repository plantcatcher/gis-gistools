// 距离计算：Haversine 球面距离 + Vincenty 椭球精确距离
// 基于 WGS84 椭球参数

export type LngLat = { lng: number; lat: number };

const R = 6371008.8; // 地球平均半径（米），用于 Haversine
const DEG = Math.PI / 180;

// WGS84 椭球参数（用于 Vincenty）
const A = 6378137.0;
const F = 1 / 298.257223563;
const B = (1 - F) * A;

/** Haversine 球面距离（米），简单快速，精度约 0.3% */
export function haversine(p1: LngLat, p2: LngLat): number {
  const lat1 = p1.lat * DEG;
  const lat2 = p2.lat * DEG;
  const dLat = (p2.lat - p1.lat) * DEG;
  const dLng = (p2.lng - p1.lng) * DEG;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Vincenty 反解法（椭球精确距离，米）
 * 精度 < 1mm，对近距/远距均稳定。
 * 迭代不收敛时（极少数）回退 Haversine。
 */
export function vincenty(p1: LngLat, p2: LngLat): number {
  const L = (p2.lng - p1.lng) * DEG;
  const U1 = Math.atan((1 - F) * Math.tan(p1.lat * DEG));
  const U2 = Math.atan((1 - F) * Math.tan(p2.lat * DEG));
  const sinU1 = Math.sin(U1);
  const cosU1 = Math.cos(U1);
  const sinU2 = Math.sin(U2);
  const cosU2 = Math.cos(U2);

  let lambda = L;
  let lambdaP: number;
  let iter = 0;
  let sinSigma: number;
  let cosSigma: number;
  let sigma: number;
  let cosSqAlpha: number;
  let cos2SigmaM: number;

  do {
    const sinLambda = Math.sin(lambda);
    const cosLambda = Math.cos(lambda);
    sinSigma = Math.sqrt(
      (cosU2 * sinLambda) ** 2 +
        (cosU1 * sinU2 - sinU1 * cosU2 * cosLambda) ** 2
    );
    if (sinSigma === 0) return 0; // 重合点
    cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
    sigma = Math.atan2(sinSigma, cosSigma);
    const sinAlpha = (cosU1 * cosU2 * sinLambda) / sinSigma;
    cosSqAlpha = 1 - sinAlpha ** 2;
    cos2SigmaM =
      cosSqAlpha === 0 ? 0 : cosSigma - (2 * sinU1 * sinU2) / cosSqAlpha;
    const C = (F / 16) * cosSqAlpha * (4 + F * (4 - 3 * cosSqAlpha));
    lambdaP = lambda;
    lambda =
      L +
      (1 - C) *
        F *
        sinAlpha *
        (sigma +
          C *
            sinSigma *
            (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM ** 2)));
  } while (Math.abs(lambda - lambdaP) > 1e-12 && ++iter < 200);

  if (iter >= 200) return haversine(p1, p2); // 不收敛，回退

  const uSq = (cosSqAlpha * (A ** 2 - B ** 2)) / B ** 2;
  const A_ =
    1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
  const B_ = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
  const deltaSigma =
    B_ *
    sinSigma *
    (cos2SigmaM +
      (B_ / 4) *
        (cosSigma * (-1 + 2 * cos2SigmaM ** 2) -
          (B_ / 6) *
            cos2SigmaM *
            (-3 + 4 * sinSigma ** 2) *
            (-3 + 4 * cos2SigmaM ** 2)));

  return B * A_ * (sigma - deltaSigma);
}

export type DistanceUnit = "m" | "km" | "mi" | "nmi";

export const unitFactors: Record<DistanceUnit, number> = {
  m: 1,
  km: 0.001,
  mi: 1 / 1609.344,
  nmi: 1 / 1852,
};

export const unitLabels: Record<DistanceUnit, string> = {
  m: "米",
  km: "千米",
  mi: "英里",
  nmi: "海里",
};

export const unitLabelsEn: Record<DistanceUnit, string> = {
  m: "m",
  km: "km",
  mi: "mi",
  nmi: "nmi",
};

/** 按指定单位格式化距离，自动选择合理小数位 */
export function formatDistance(meters: number, unit: DistanceUnit, lang: "zh" | "en" = "zh"): string {
  const v = meters * unitFactors[unit];
  const digits = v >= 100 ? 2 : v >= 1 ? 3 : 4;
  return `${v.toFixed(digits)} ${lang === "en" ? unitLabelsEn[unit] : unitLabels[unit]}`;
}
