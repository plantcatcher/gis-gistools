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
import { useLang, useT } from "@/components/LangProvider";

const SAMPLE = {
  zh: `{
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature", "properties": { "name": "点" },
      "geometry": { "type": "Point", "coordinates": [116.3974, 39.9087] } }
  ]
}`,
  en: `{
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature", "properties": { "name": "Point" },
      "geometry": { "type": "Point", "coordinates": [116.3974, 39.9087] } }
  ]
}`,
};

const copy = {
  zh: {
    radius: "缓冲半径",
    unit: "单位",
    unitMeters: "米 (m)",
    unitKilometers: "千米 (km)",
    unitMiles: "英里 (mi)",
    generate: "生成缓冲区",
    downloadResult: "下载结果",
    uploadFile: "上传文件",
    inputGeoJSON: "输入 GeoJSON",
    outputBuffer: "输出缓冲区 (GeoJSON)",
    errParse: "无法解析 GeoJSON",
    errRadius: "请输入正数半径",
    errEmpty: "缓冲区生成为空，请检查输入几何",
    errBuffer: (msg: string) => `缓冲区失败：${msg}`,
    errRead: "文件读取失败",
  },
  en: {
    radius: "Buffer radius",
    unit: "Unit",
    unitMeters: "Meters (m)",
    unitKilometers: "Kilometers (km)",
    unitMiles: "Miles (mi)",
    generate: "Generate buffer",
    downloadResult: "Download result",
    uploadFile: "Upload file",
    inputGeoJSON: "Input GeoJSON",
    outputBuffer: "Output buffer (GeoJSON)",
    errParse: "Unable to parse GeoJSON",
    errRadius: "Please enter a positive radius",
    errEmpty: "Buffer result is empty; please check the input geometry",
    errBuffer: (msg: string) => `Buffer failed: ${msg}`,
    errRead: "Failed to read file",
  },
};

const UNITS: { v: "meters" | "kilometers" | "miles" }[] = [
  { v: "meters" },
  { v: "kilometers" },
  { v: "miles" },
];

export function BufferTool() {
  const lang = useLang();
  const t = useT(copy);
  const [text, setText] = useState(SAMPLE[lang]);
  const [radius, setRadius] = useState("1000");
  const [unit, setUnit] = useState<"meters" | "kilometers" | "miles">("meters");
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
    const r = parseFloat(radius);
    if (!Number.isFinite(r) || r <= 0) {
      setError(t.errRadius);
      return;
    }
    try {
      const out = turfBuffer(fc, r, { units: unit, steps: 16 });
      if (!out) {
        setError(t.errEmpty);
        setResultText("");
        return;
      }
      const s = stringifyGeoJSON(out as FeatureCollection);
      setResultText(s);
      setError("");
    } catch (e) {
      setError(t.errBuffer((e as Error).message));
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
      setError(t.errRead);
    }
  };

  const unitText: Record<"meters" | "kilometers" | "miles", string> = {
    meters: t.unitMeters,
    kilometers: t.unitKilometers,
    miles: t.unitMiles,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.radius}</label>
          <input
            className="input-field w-32 font-mono"
            value={radius}
            onChange={(e) => setRadius(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">{t.unit}</label>
          <select
            className="input-field w-auto"
            value={unit}
            onChange={(e) => setUnit(e.target.value as typeof unit)}
          >
            {UNITS.map((u) => (
              <option key={u.v} value={u.v}>
                {unitText[u.v]}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn-primary" onClick={run} disabled={!fc}>
          {t.generate}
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
          <span className="text-sm font-medium text-slate-700">{t.outputBuffer}</span>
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
