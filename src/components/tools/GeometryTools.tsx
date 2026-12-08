"use client";

import { useMemo, useState } from "react";
import type { FeatureCollection } from "geojson";
import {
  parseGeoJSON,
  stringifyGeoJSON,
  downloadText,
  readFileAsText,
  runGeometryOp,
  type GeometryOp,
} from "@/lib/geo";
import { MapLibreMap } from "@/components/MapLibreMap";
import { useLang, useT } from "@/components/LangProvider";

const SAMPLE = {
  zh: `{
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature", "properties": { "id": 1 },
      "geometry": { "type": "Polygon", "coordinates": [[[116.38,39.90],[116.42,39.90],[116.42,39.93],[116.38,39.93],[116.38,39.90]]] } },
    { "type": "Feature", "properties": { "id": 2 },
      "geometry": { "type": "Point", "coordinates": [116.40, 39.92] } }
  ]
}`,
  en: `{
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature", "properties": { "id": 1 },
      "geometry": { "type": "Polygon", "coordinates": [[[116.38,39.90],[116.42,39.90],[116.42,39.93],[116.38,39.93],[116.38,39.90]]] } },
    { "type": "Feature", "properties": { "id": 2 },
      "geometry": { "type": "Point", "coordinates": [116.40, 39.92] } }
  ]
}`,
};

const OPS: GeometryOp[] = ["centroid", "bbox", "convex", "simplify", "merge", "explode"];

const copy = {
  zh: {
    operation: "运算：",
    opCentroid: "质心",
    opBbox: "边界框",
    opConvex: "凸包",
    opSimplify: "简化",
    opMerge: "合并",
    opExplode: "炸开",
    tolerance: "容差(度)",
    run: "运行",
    downloadResult: "下载结果",
    uploadFile: "上传文件",
    inputGeoJSON: "输入 GeoJSON",
    outputResult: "输出结果 (GeoJSON)",
    errParse: "无法解析 GeoJSON",
    errEmpty: "结果为空（请检查输入几何）",
    errRun: (msg: string) => `运算失败：${msg}`,
    errRead: "文件读取失败",
  },
  en: {
    operation: "Operation:",
    opCentroid: "Centroid",
    opBbox: "Bounding box",
    opConvex: "Convex hull",
    opSimplify: "Simplify",
    opMerge: "Merge",
    opExplode: "Explode",
    tolerance: "Tolerance (degrees)",
    run: "Run",
    downloadResult: "Download result",
    uploadFile: "Upload file",
    inputGeoJSON: "Input GeoJSON",
    outputResult: "Output result (GeoJSON)",
    errParse: "Unable to parse GeoJSON",
    errEmpty: "Result is empty (please check the input geometry)",
    errRun: (msg: string) => `Operation failed: ${msg}`,
    errRead: "Failed to read file",
  },
};

export function GeometryTools() {
  const lang = useLang();
  const t = useT(copy);
  const [text, setText] = useState(SAMPLE[lang]);
  const [op, setOp] = useState<GeometryOp>("convex");
  const [tolerance, setTolerance] = useState("0.001");
  const [error, setError] = useState("");
  const [resultText, setResultText] = useState("");

  const fc = useMemo<FeatureCollection | null>(() => {
    if (!text.trim()) return null;
    const r = parseGeoJSON(text);
    if (!r) {
      setError(t.errParse);
      return null;
    }
    setError("");
    return r;
  }, [text, t]);

  const run = () => {
    if (!fc) return;
    try {
      const tol = op === "simplify" ? parseFloat(tolerance) || 0.001 : 0.001;
      const out = runGeometryOp(op, fc, tol);
      if (out.features.length === 0) {
        setError(t.errEmpty);
        setResultText("");
        return;
      }
      const s = stringifyGeoJSON(out);
      setResultText(s);
      setError("");
    } catch (e) {
      setError(t.errRun((e as Error).message));
      setResultText("");
    }
  };

  const resultFc = useMemo<FeatureCollection | null>(
    () => (resultText ? parseGeoJSON(resultText) : null),
    [resultText]
  );

  const download = () => resultText && downloadText(resultText, `geometry-${op}.geojson`);

  const handleFile = async (file: File) => {
    try {
      setText(await readFileAsText(file));
    } catch {
      setError(t.errRead);
    }
  };

  const opText: Record<GeometryOp, string> = {
    centroid: t.opCentroid,
    bbox: t.opBbox,
    convex: t.opConvex,
    simplify: t.opSimplify,
    merge: t.opMerge,
    explode: t.opExplode,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-700">{t.operation}</span>
        <select
          className="input-field w-auto"
          value={op}
          onChange={(e) => setOp(e.target.value as GeometryOp)}
        >
          {OPS.map((o) => (
            <option key={o} value={o}>
              {opText[o]}
            </option>
          ))}
        </select>
        {op === "simplify" && (
          <span className="flex items-center gap-1">
            <span className="text-xs text-slate-500">{t.tolerance}</span>
            <input
              className="input-field w-24 font-mono"
              value={tolerance}
              onChange={(e) => setTolerance(e.target.value)}
            />
          </span>
        )}
        <button type="button" className="btn-primary" onClick={run} disabled={!fc}>
          {t.run}
        </button>
        <button type="button" className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50" onClick={download} disabled={!resultText}>
          {t.downloadResult}
        </button>
        <label className="cursor-pointer text-sm font-medium text-brand-700 transition hover:text-brand-600">
          {t.uploadFile}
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
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <span className="text-sm font-medium text-slate-700">{t.inputGeoJSON}</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            className="input-field font-mono text-xs h-64"
          />
        </div>
        <div className="space-y-2">
          <span className="text-sm font-medium text-slate-700">{t.outputResult}</span>
          <textarea
            value={resultText}
            readOnly
            spellCheck={false}
            className="input-field font-mono text-xs h-64"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {resultFc && <MapLibreMap geojson={resultFc} />}
    </div>
  );
}
