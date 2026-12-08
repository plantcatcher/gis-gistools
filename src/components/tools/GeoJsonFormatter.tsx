"use client";

import { useMemo, useState } from "react";
import type { FeatureCollection, GeoJSON } from "geojson";
import {
  parseGeoJSON,
  stringifyGeoJSON,
  downloadText,
  readFileAsText,
  geometryStats,
  validateGeoJSONString,
} from "@/lib/geo";
import { useLang, useT } from "@/components/LangProvider";

const labels = {
  zh: {
    parseInvalid: "JSON 格式错误，无法解析",
    formatFailed: "无法格式化：JSON 格式错误",
    minifyFailed: "无法压缩：JSON 格式错误",
    readFailed: "文件读取失败",
    pretty: "格式化美化",
    minify: "压缩 (Minify)",
    copy: "复制",
    download: "下载",
    upload: "上传文件",
    clear: "清空",
    placeholder: "在此粘贴 GeoJSON…",
    validPassed: "✓ 结构校验通过",
    hasErrors: "✗ 存在错误",
    featureCount: (n: number) => `要素 ${n} 个`,
    errors: (n: number) => `错误（${n}）`,
    warnings: (n: number) => `警告（${n}）`,
    geometryStats: "几何类型统计",
    none: "无",
    bbox: "边界框 (bbox)",
    noCoords: "无坐标",
  },
  en: {
    parseInvalid: "Invalid JSON, unable to parse",
    formatFailed: "Unable to format: invalid JSON",
    minifyFailed: "Unable to minify: invalid JSON",
    readFailed: "Failed to read the file",
    pretty: "Format & beautify",
    minify: "Minify",
    copy: "Copy",
    download: "Download",
    upload: "Upload file",
    clear: "Clear",
    placeholder: "Paste GeoJSON here…",
    validPassed: "✓ Structure validation passed",
    hasErrors: "✗ Errors found",
    featureCount: (n: number) => `${n} features`,
    errors: (n: number) => `Errors (${n})`,
    warnings: (n: number) => `Warnings (${n})`,
    geometryStats: "Geometry type stats",
    none: "None",
    bbox: "Bounding box (bbox)",
    noCoords: "No coordinates",
  },
};

const SAMPLE = {
  zh: `{
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature", "properties": { "name": "示例点" },
      "geometry": { "type": "Point", "coordinates": [116.3974, 39.9087] } }
  ]
}`,
  en: `{
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature", "properties": { "name": "Sample point" },
      "geometry": { "type": "Point", "coordinates": [116.3974, 39.9087] } }
  ]
}`,
};

function computeBbox(fc: FeatureCollection): [number, number, number, number] | null {
  let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
  const collect = (c: number[]) => {
    for (let i = 0; i < c.length; i += 2) {
      minLng = Math.min(minLng, c[i]);
      maxLng = Math.max(maxLng, c[i]);
      minLat = Math.min(minLat, c[i + 1]);
      maxLat = Math.max(maxLat, c[i + 1]);
    }
  };
  const deep = (arr: unknown) => {
    if (typeof (arr as number[])[0] === "number") collect(arr as number[]);
    else (arr as unknown[]).forEach(deep);
  };
  fc.features.forEach((f) => f.geometry && deep((f.geometry as { coordinates: unknown }).coordinates));
  return Number.isFinite(minLng) ? [minLng, minLat, maxLng, maxLat] : null;
}

export function GeoJsonFormatter() {
  const lang = useLang();
  const t = useT(labels);
  const [text, setText] = useState(SAMPLE[lang]);
  const [error, setError] = useState("");

  const parsed = useMemo<FeatureCollection | null>(() => {
    if (!text.trim()) {
      setError("");
      return null;
    }
    const r = parseGeoJSON(text);
    if (!r) {
      setError(labels[lang].parseInvalid);
      return null;
    }
    setError("");
    return r;
  }, [text, lang]);

  const validation = useMemo(() => {
    if (!text.trim()) return null;
    return validateGeoJSONString(text);
  }, [text]);

  const parseErrorMsg = useMemo(() => {
    if (validation && "parseError" in validation) return validation.parseError;
    return null;
  }, [validation]);

  const bbox = useMemo(() => (parsed ? computeBbox(parsed) : null), [parsed]);
  const stats = useMemo(() => (parsed ? geometryStats(parsed) : {}), [parsed]);

  const pretty = () => {
    const r = parseGeoJSON(text);
    if (r) setText(stringifyGeoJSON(r));
    else setError(t.formatFailed);
  };
  const minify = () => {
    const r = parseGeoJSON(text);
    if (r) setText(JSON.stringify(r));
    else setError(t.minifyFailed);
  };
  const copy = () => text && navigator.clipboard?.writeText(text);
  const download = () => {
    if (parsed) downloadText(stringifyGeoJSON(parsed), "formatted.geojson");
  };

  const handleFile = async (file: File) => {
    try {
      setText(await readFileAsText(file));
    } catch {
      setError(t.readFailed);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-primary" onClick={pretty}>{t.pretty}</button>
        <button type="button" className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50" onClick={minify}>{t.minify}</button>
        <button type="button" className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50" onClick={copy}>{t.copy}</button>
        <button type="button" className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50" onClick={download}>{t.download}</button>
        <label className="cursor-pointer text-sm font-medium text-brand-700 transition hover:text-brand-600">
          {t.upload}
          <input
            type="file"
            accept=".geojson,.json,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = "";
            }}
          />
        </label>
        <button type="button" className="text-xs font-medium text-slate-500 transition hover:text-slate-700" onClick={() => setText("")}>{t.clear}</button>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        className="input-field font-mono text-xs h-72"
        placeholder={t.placeholder}
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      {validation && !("parseError" in validation) && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${
                validation.valid
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {validation.valid ? t.validPassed : t.hasErrors}
            </span>
            <span className="text-sm text-slate-500">{t.featureCount(validation.featureCount)}</span>
          </div>

          {validation.errors.length > 0 && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="mb-1 text-sm font-medium text-red-700">{t.errors(validation.errors.length)}</p>
              <ul className="list-disc space-y-0.5 pl-5 text-xs text-red-600">
                {validation.errors.slice(0, 12).map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          )}
          {validation.warnings.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="mb-1 text-sm font-medium text-amber-700">{t.warnings(validation.warnings.length)}</p>
              <ul className="list-disc space-y-0.5 pl-5 text-xs text-amber-600">
                {validation.warnings.slice(0, 12).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="mb-1 text-sm font-medium text-slate-700">{t.geometryStats}</p>
              {Object.keys(stats).length === 0 ? (
                <p className="text-xs text-slate-500">{t.none}</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(stats).map(([t, n]) => (
                    <span key={t} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {t} {n}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="mb-1 text-sm font-medium text-slate-700">{t.bbox}</p>
              {bbox ? (
                <p className="font-mono text-xs text-slate-700">
                  [{bbox[0].toFixed(5)}, {bbox[1].toFixed(5)}, {bbox[2].toFixed(5)}, {bbox[3].toFixed(5)}]
                </p>
              ) : (
                <p className="text-xs text-slate-500">{t.noCoords}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {parseErrorMsg && <p className="text-sm text-red-600">{parseErrorMsg}</p>}
    </div>
  );
}
