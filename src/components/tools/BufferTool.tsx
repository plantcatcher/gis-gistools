"use client";

import { useMemo, useState } from "react";
import type { FeatureCollection } from "geojson";
import { buffer as turfBuffer } from "@turf/buffer";
import {
  parseGeoJSON,
  stringifyGeoJSON,
  downloadText,
  readFileAsText,
} from "@/lib/geo";
import { MapLibreMap } from "@/components/MapLibreMap";

const SAMPLE = `{
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature", "properties": { "name": "点" },
      "geometry": { "type": "Point", "coordinates": [116.3974, 39.9087] } }
  ]
}`;

const UNITS: { v: "meters" | "kilometers" | "miles"; label: string }[] = [
  { v: "meters", label: "米 (m)" },
  { v: "kilometers", label: "千米 (km)" },
  { v: "miles", label: "英里 (mi)" },
];

export function BufferTool() {
  const [text, setText] = useState(SAMPLE);
  const [radius, setRadius] = useState("1000");
  const [unit, setUnit] = useState<"meters" | "kilometers" | "miles">("meters");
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
    const r = parseFloat(radius);
    if (!Number.isFinite(r) || r <= 0) {
      setError("请输入正数半径");
      return;
    }
    try {
      const out = turfBuffer(fc, r, { units: unit, steps: 16 });
      if (!out) {
        setError("缓冲区生成为空，请检查输入几何");
        setResultText("");
        return;
      }
      const s = stringifyGeoJSON(out as FeatureCollection);
      setResultText(s);
      setError("");
    } catch (e) {
      setError(`缓冲区失败：${(e as Error).message}`);
      setResultText("");
    }
  };

  const resultFc = useMemo<FeatureCollection | null>(
    () => (resultText ? parseGeoJSON(resultText) : null),
    [resultText]
  );

  const download = () => resultText && downloadText(resultText, "buffer.geojson");

  const handleFile = async (file: File) => {
    try {
      setText(await readFileAsText(file));
    } catch {
      setError("文件读取失败");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">缓冲半径</label>
          <input
            className="input-field w-32 font-mono"
            value={radius}
            onChange={(e) => setRadius(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">单位</label>
          <select
            className="input-field w-auto"
            value={unit}
            onChange={(e) => setUnit(e.target.value as typeof unit)}
          >
            {UNITS.map((u) => (
              <option key={u.v} value={u.v}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn-primary" onClick={run} disabled={!fc}>
          生成缓冲区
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
          <span className="text-sm font-medium text-slate-700">输出缓冲区 (GeoJSON)</span>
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
