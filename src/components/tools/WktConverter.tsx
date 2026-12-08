"use client";

import { useMemo, useState } from "react";
import type { FeatureCollection } from "geojson";
import { MapLibreMap } from "@/components/MapLibreMap";
import { useLang, useT } from "@/components/LangProvider";
import {
  wktToFeatureCollection,
  featureCollectionToWkt,
  parseGeoJSON,
  stringifyGeoJSON,
  downloadText,
  geometryStats,
} from "@/lib/geo";

// WKT 示例：北京天安门附近的矩形多边形
const SAMPLE_WKT = `POLYGON ((116.404 39.915, 116.504 39.915, 116.504 39.815, 116.404 39.815, 116.404 39.915))`;

// GeoJSON 示例：一个简单的 FeatureCollection（LineString）
const SAMPLE_GEOJSON = {
  zh: `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "示例线" },
      "geometry": {
        "type": "LineString",
        "coordinates": [
          [116.404, 39.915],
          [116.504, 39.815]
        ]
      }
    }
  ]
}`,
  en: `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "Sample line" },
      "geometry": {
        "type": "LineString",
        "coordinates": [
          [116.404, 39.915],
          [116.504, 39.815]
        ]
      }
    }
  ]
}`,
};

const copy = {
  zh: {
    modeWktToGeo: "WKT → GeoJSON",
    modeGeoToWkt: "GeoJSON → WKT",
    loadSample: "载入示例",
    clear: "清空",
    wktPlaceholder: "输入 WKT 文本，例如：POINT (116.404 39.915)",
    geoPlaceholder: "输入 GeoJSON 文本…",
    convert: "转换",
    errEmptyWkt: "请输入 WKT 文本",
    errParseWkt: "WKT 解析失败",
    errEmptyGeo: "请输入 GeoJSON 文本",
    errParseGeo: "无法解析 GeoJSON，请检查 JSON 格式是否正确",
    errSerializeWkt: "WKT 序列化失败",
    featureCount: (n: number) => `要素 ${n}`,
    download: "下载 GeoJSON",
    geojsonOutput: "GeoJSON 输出",
    wktOutput: "WKT 输出",
    copied: "已复制",
    copyWkt: "复制 WKT",
  },
  en: {
    modeWktToGeo: "WKT → GeoJSON",
    modeGeoToWkt: "GeoJSON → WKT",
    loadSample: "Load sample",
    clear: "Clear",
    wktPlaceholder: "Enter WKT text, e.g. POINT (116.404 39.915)",
    geoPlaceholder: "Enter GeoJSON text…",
    convert: "Convert",
    errEmptyWkt: "Enter WKT text",
    errParseWkt: "WKT parsing failed",
    errEmptyGeo: "Enter GeoJSON text",
    errParseGeo: "Could not parse GeoJSON. Check that the JSON is valid.",
    errSerializeWkt: "WKT serialization failed",
    featureCount: (n: number) => `${n} features`,
    download: "Download GeoJSON",
    geojsonOutput: "GeoJSON output",
    wktOutput: "WKT output",
    copied: "Copied",
    copyWkt: "Copy WKT",
  },
};

type Mode = "wkt2geo" | "geo2wkt";

// WKT → GeoJSON 结果
type WktResult = { fc: FeatureCollection | null; text: string; error: string };
// GeoJSON → WKT 结果
type GeoResult = { wkt: string; fc: FeatureCollection | null; error: string };

/** 复制按钮 */
function CopyButton({ text, label }: { text: string; label: string }) {
  const t = useT(copy);
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* 忽略剪贴板错误 */
        }
      }}
      className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
    >
      {copied ? t.copied : label}
    </button>
  );
}

export function WktConverter() {
  const lang = useLang();
  const t = useT(copy);
  const [mode, setMode] = useState<Mode>("wkt2geo");

  const [wktInput, setWktInput] = useState(SAMPLE_WKT);
  const [wktResult, setWktResult] = useState<WktResult | null>(null);

  const [geoInput, setGeoInput] = useState(SAMPLE_GEOJSON[lang]);
  const [geoResult, setGeoResult] = useState<GeoResult | null>(null);

  // WKT → GeoJSON 转换
  const handleWktConvert = () => {
    const trimmed = wktInput.trim();
    if (!trimmed) {
      setWktResult({ fc: null, text: "", error: t.errEmptyWkt });
      return;
    }
    try {
      const fc = wktToFeatureCollection(trimmed);
      setWktResult({ fc, text: stringifyGeoJSON(fc), error: "" });
    } catch (e) {
      setWktResult({
        fc: null,
        text: "",
        error: e instanceof Error ? e.message : t.errParseWkt,
      });
    }
  };

  // GeoJSON → WKT 转换
  const handleGeoConvert = () => {
    const trimmed = geoInput.trim();
    if (!trimmed) {
      setGeoResult({ wkt: "", fc: null, error: t.errEmptyGeo });
      return;
    }
    const fc = parseGeoJSON(trimmed);
    if (!fc) {
      setGeoResult({
        wkt: "",
        fc: null,
        error: t.errParseGeo,
      });
      return;
    }
    try {
      const wkt = featureCollectionToWkt(fc);
      setGeoResult({ wkt, fc, error: "" });
    } catch (e) {
      setGeoResult({
        wkt: "",
        fc,
        error: e instanceof Error ? e.message : t.errSerializeWkt,
      });
    }
  };

  // 几何类型统计
  const wktStats = useMemo(
    () => (wktResult?.fc ? geometryStats(wktResult.fc) : {}),
    [wktResult]
  );
  const wktFeatureCount = wktResult?.fc?.features.length ?? 0;

  const geoStats = useMemo(
    () => (geoResult?.fc ? geometryStats(geoResult.fc) : {}),
    [geoResult]
  );
  const geoFeatureCount = geoResult?.fc?.features.length ?? 0;

  // 下载 GeoJSON
  const handleDownload = () => {
    if (!wktResult?.fc) return;
    downloadText(wktResult.text, "geojson-export.geojson");
  };

  return (
    <div className="space-y-5">
      {/* 方向切换 Tab */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
        {(["wkt2geo", "geo2wkt"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              mode === m
                ? "bg-white text-brand-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {m === "wkt2geo" ? t.modeWktToGeo : t.modeGeoToWkt}
          </button>
        ))}
      </div>

      {/* WKT → GeoJSON 模式 */}
      {mode === "wkt2geo" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setWktInput(SAMPLE_WKT)}
                className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
              >
                {t.loadSample}
              </button>
              <button
                type="button"
                onClick={() => {
                  setWktInput("");
                  setWktResult(null);
                }}
                className="text-xs font-medium text-slate-500 transition hover:text-slate-700"
              >
                {t.clear}
              </button>
            </div>
            <textarea
              value={wktInput}
              onChange={(e) => setWktInput(e.target.value)}
              placeholder={t.wktPlaceholder}
              spellCheck={false}
              className="input-field font-mono text-xs h-48"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={handleWktConvert} className="btn-primary">
              {t.convert}
            </button>
            {wktResult?.error && (
              <p className="text-sm text-red-600">{wktResult.error}</p>
            )}
          </div>

          {/* 转换结果：地图 + GeoJSON 文本 + 下载 */}
          {wktResult?.fc && (
            <div className="space-y-4 border-t border-slate-200 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {t.featureCount(wktFeatureCount)}
                  </span>
                  {Object.entries(wktStats).map(([type, count]) => (
                    <span
                      key={type}
                      className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                    >
                      {type} {count}
                    </span>
                  ))}
                </div>
                <button type="button" onClick={handleDownload} className="btn-primary">
                  {t.download}
                </button>
              </div>

              <MapLibreMap geojson={wktResult.fc} />

              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">{t.geojsonOutput}</p>
                <pre className="max-h-96 overflow-x-auto overflow-y-auto rounded-lg bg-slate-50 p-4 text-xs">
                  {wktResult.text}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* GeoJSON → WKT 模式 */}
      {mode === "geo2wkt" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setGeoInput(SAMPLE_GEOJSON[lang])}
                className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
              >
                {t.loadSample}
              </button>
              <button
                type="button"
                onClick={() => {
                  setGeoInput("");
                  setGeoResult(null);
                }}
                className="text-xs font-medium text-slate-500 transition hover:text-slate-700"
              >
                {t.clear}
              </button>
            </div>
            <textarea
              value={geoInput}
              onChange={(e) => setGeoInput(e.target.value)}
              placeholder={t.geoPlaceholder}
              spellCheck={false}
              className="input-field font-mono text-xs h-48"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={handleGeoConvert} className="btn-primary">
              {t.convert}
            </button>
            {geoResult?.error && (
              <p className="text-sm text-red-600">{geoResult.error}</p>
            )}
          </div>

          {/* 转换结果：WKT 文本（可复制）+ 地图预览 */}
          {geoResult?.wkt && (
            <div className="space-y-4 border-t border-slate-200 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {t.featureCount(geoFeatureCount)}
                  </span>
                  {Object.entries(geoStats).map(([type, count]) => (
                    <span
                      key={type}
                      className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                    >
                      {type} {count}
                    </span>
                  ))}
                </div>
                <CopyButton text={geoResult.wkt} label={t.copyWkt} />
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">{t.wktOutput}</p>
                <pre className="max-h-96 overflow-x-auto overflow-y-auto rounded-lg bg-slate-50 p-4 text-xs">
                  {geoResult.wkt}
                </pre>
              </div>

              {geoResult.fc && <MapLibreMap geojson={geoResult.fc} />}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
