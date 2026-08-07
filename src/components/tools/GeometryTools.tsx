"use client";

import { useMemo, useState } from "react";
import type { FeatureCollection } from "geojson";
import {
  parseGeoJSON,
  stringifyGeoJSON,
  downloadText,
  readFileAsText,
  runGeometryOp,
  OP_LABELS,
  type GeometryOp,
} from "@/lib/geo";
import { MapLibreMap } from "@/components/MapLibreMap";

const SAMPLE = `{
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature", "properties": { "id": 1 },
      "geometry": { "type": "Polygon", "coordinates": [[[116.38,39.90],[116.42,39.90],[116.42,39.93],[116.38,39.93],[116.38,39.90]]] } },
    { "type": "Feature", "properties": { "id": 2 },
      "geometry": { "type": "Point", "coordinates": [116.40, 39.92] } }
  ]
}`;

const OPS: GeometryOp[] = ["centroid", "bbox", "convex", "simplify", "merge", "explode"];

export function GeometryTools() {
  const [text, setText] = useState(SAMPLE);
  const [op, setOp] = useState<GeometryOp>("convex");
  const [tolerance, setTolerance] = useState("0.001");
  const [error, setError] = useState("");
  const [resultText, setResultText] = useState("");

  const fc = useMemo<FeatureCollection | null>(() => {
    if (!text.trim()) return null;
    const r = parseGeoJSON(text);
    if (!r) {
      setError("无法解析 GeoJSON");
      return null;
    }
    setError("");
    return r;
  }, [text]);

  const run = () => {
    if (!fc) return;
    try {
      const tol = op === "simplify" ? parseFloat(tolerance) || 0.001 : 0.001;
      const out = runGeometryOp(op, fc, tol);
      if (out.features.length === 0) {
        setError("结果为空（请检查输入几何）");
        setResultText("");
        return;
      }
      const s = stringifyGeoJSON(out);
      setResultText(s);
      setError("");
    } catch (e) {
      setError(`运算失败：${(e as Error).message}`);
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
      setError("文件读取失败");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-700">运算：</span>
        <select
          className="input-field w-auto"
          value={op}
          onChange={(e) => setOp(e.target.value as GeometryOp)}
        >
          {OPS.map((o) => (
            <option key={o} value={o}>
              {OP_LABELS[o]}
            </option>
          ))}
        </select>
        {op === "simplify" && (
          <span className="flex items-center gap-1">
            <span className="text-xs text-slate-500">容差(度)</span>
            <input
              className="input-field w-24 font-mono"
              value={tolerance}
              onChange={(e) => setTolerance(e.target.value)}
            />
          </span>
        )}
        <button type="button" className="btn-primary" onClick={run} disabled={!fc}>
          运行
        </button>
        <button type="button" className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50" onClick={download} disabled={!resultText}>
          下载结果
        </button>
        <label className="cursor-pointer text-sm font-medium text-brand-700 transition hover:text-brand-600">
          上传文件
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
          <span className="text-sm font-medium text-slate-700">输入 GeoJSON</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            className="input-field font-mono text-xs h-64"
          />
        </div>
        <div className="space-y-2">
          <span className="text-sm font-medium text-slate-700">输出结果 (GeoJSON)</span>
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
