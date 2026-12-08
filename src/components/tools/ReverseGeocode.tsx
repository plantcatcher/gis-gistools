"use client";

// 逆地理编码：经纬度 → 地址。调用 OpenStreetMap Nominatim 公共 API（免费、无需 key）。
// 浏览器端直连，坐标不经过本站服务器。
import { useState } from "react";
import { MapPicker } from "@/components/MapPicker";
import { useT } from "@/components/LangProvider";
import type { BasemapId } from "@/lib/basemap";

const copy = {
  zh: {
    intro:
      "在地图上单击拾取坐标，或手动输入经纬度，查询该位置的详细地址。使用 OpenStreetMap Nominatim 公共接口（免费、无需密钥），请求直接从你的浏览器发出。",
    lng: "经度 (lng)",
    lat: "纬度 (lat)",
    query: "查询地址",
    querying: "查询中…",
    clear: "清空",
    copyLabel: "复制",
    copied: "已复制",
    addressLabel: "完整地址",
    detailLabel: "地址组成",
    empty: "尚未查询。拾取或输入坐标后点击「查询地址」。",
    errInvalid: "请输入有效的经纬度",
    errRange: "经度需在 -180~180，纬度需在 -90~90 之间",
    errNetwork: "查询失败：网络错误或接口限流，请稍后重试",
    errNotFound: "未找到该位置的地址信息（可能在海洋或无人区）",
    noteText:
      "说明：Nominatim 公共接口限流约 1 次/秒，适合单点查询；中国大陆区域的中文地址覆盖以 OpenStreetMap 社区数据为准，门牌级精度因地区而异。坐标系按 WGS84 查询，从地图拾取的坐标已自动换算。",
    displayName: "显示名称",
    fieldLabels: {
      country: "国家",
      state: "省/州",
      province: "省/州",
      city: "城市",
      county: "县/区",
      town: "镇",
      village: "村",
      suburb: "街道/郊区",
      road: "道路",
      house_number: "门牌号",
      postcode: "邮编",
      neighbourhood: "社区",
      city_district: "市辖区",
    } as Record<string, string>,
  },
  en: {
    intro:
      "Click on the map to pick coordinates or enter them manually, then look up the address at that location. Uses the free OpenStreetMap Nominatim API — requests go directly from your browser.",
    lng: "Longitude (lng)",
    lat: "Latitude (lat)",
    query: "Look up address",
    querying: "Looking up…",
    clear: "Clear",
    copyLabel: "Copy",
    copied: "Copied",
    addressLabel: "Full address",
    detailLabel: "Address parts",
    empty: "Nothing looked up yet. Pick or enter coordinates and press “Look up address”.",
    errInvalid: "Enter valid longitude and latitude",
    errRange: "Longitude must be -180~180 and latitude -90~90",
    errNetwork: "Lookup failed: network error or rate limit. Try again shortly.",
    errNotFound: "No address found at this location (it may be over the ocean or an uninhabited area)",
    noteText:
      "Note: the public Nominatim API is rate-limited to about 1 request/second and suits single lookups. Coverage and house-number precision vary by region. Coordinates are queried as WGS84; map picks are converted automatically.",
    displayName: "Display name",
    fieldLabels: {
      country: "Country",
      state: "State/Province",
      province: "State/Province",
      city: "City",
      county: "County/District",
      town: "Town",
      village: "Village",
      suburb: "Suburb",
      road: "Road",
      house_number: "House number",
      postcode: "Postcode",
      neighbourhood: "Neighbourhood",
      city_district: "City district",
    } as Record<string, string>,
  },
};

type NominatimResult = {
  display_name: string;
  address: Record<string, string>;
  lat: string;
  lon: string;
  type?: string;
  class?: string;
};

export function ReverseGeocode() {
  const t = useT(copy);
  const [picked, setPicked] = useState<{ lng: number; lat: number } | null>(null);
  const [manualLng, setManualLng] = useState("");
  const [manualLat, setManualLat] = useState("");
  const [baseMap, setBaseMap] = useState<BasemapId>("osm");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NominatimResult | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const doQuery = async (lng: number, lat: number) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=jsonv2&accept-language=zh-CN,zh,en&zoom=18`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.error || !data.display_name) {
        setError(t.errNotFound);
      } else {
        setResult(data as NominatimResult);
      }
    } catch {
      setError(t.errNetwork);
    } finally {
      setLoading(false);
    }
  };

  const handleQuery = () => {
    // 优先手动输入，其次地图拾取
    const lo = manualLng.trim() ? parseFloat(manualLng) : picked?.lng;
    const la = manualLat.trim() ? parseFloat(manualLat) : picked?.lat;
    if (lo === undefined || la === undefined || Number.isNaN(lo) || Number.isNaN(la)) {
      setError(t.errInvalid);
      return;
    }
    if (lo < -180 || lo > 180 || la < -90 || la > 90) {
      setError(t.errRange);
      return;
    }
    setPicked({ lng: lo, lat: la });
    doQuery(lo, la);
  };

  const copyText = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  // 地址组成字段（有内容的才显示，保持固定顺序）
  const addressParts = result?.address
    ? Object.keys(t.fieldLabels)
        .filter((k) => result.address[k])
        // 去重 display_name 已有的重复层级
        .map((k) => ({ key: k, label: t.fieldLabels[k], value: result.address[k] }))
    : [];

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">{t.intro}</p>

      <MapPicker
        position={picked}
        baseMap={baseMap}
        onPick={(lng, lat) => {
          setPicked({ lng, lat });
          setManualLng(lng.toFixed(6));
          setManualLat(lat.toFixed(6));
        }}
        onBaseMapChange={setBaseMap}
      />

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.lng}</label>
          <input
            className="input-field w-40 font-mono"
            placeholder="116.404"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.lat}</label>
          <input
            className="input-field w-40 font-mono"
            placeholder="39.915"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
          />
        </div>
        <button type="button" className="btn-primary disabled:opacity-50" onClick={handleQuery} disabled={loading}>
          {loading ? t.querying : t.query}
        </button>
        <button
          type="button"
          className="text-sm font-medium text-slate-500 transition hover:text-slate-700"
          onClick={() => {
            setPicked(null);
            setManualLng("");
            setManualLat("");
            setResult(null);
            setError("");
          }}
        >
          {t.clear}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {result ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-brand-300 bg-brand-50 p-4 ring-1 ring-brand-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-brand-600">{t.addressLabel}</span>
              <button
                type="button"
                onClick={() => copyText(result.display_name)}
                className="text-xs font-medium text-brand-700 transition hover:text-brand-600"
              >
                {copied ? t.copied : t.copyLabel}
              </button>
            </div>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-900">
              {result.display_name}
            </p>
          </div>

          {addressParts.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">{t.detailLabel}</p>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {addressParts.map((p) => (
                      <tr key={p.key} className="hover:bg-slate-50">
                        <td className="w-32 px-3 py-2 text-xs text-slate-500">{p.label}</td>
                        <td className="px-3 py-2 text-slate-800">{p.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        !error && <p className="text-sm text-slate-500">{t.empty}</p>
      )}

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs leading-relaxed text-slate-500">{t.noteText}</p>
      </div>
    </div>
  );
}
