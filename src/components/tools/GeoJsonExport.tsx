"use client";

import { useMemo, useState } from "react";
import type { FeatureCollection } from "geojson";
import {
  parseGeoJSON,
  stringifyGeoJSON,
  downloadText,
  readFileAsText,
  geojsonToKml,
  geojsonToGpx,
  geojsonToCsv,
} from "@/lib/geo";
import { useLang, useT } from "@/components/LangProvider";

type Fmt = "kml" | "gpx" | "csv";

const copy = {
  zh: {
    parseInvalid: "无法解析 GeoJSON，或其中没有要素",
    convertFailed: (msg: string) => `转换失败：${msg}`,
    readFailed: "文件读取失败",
    outputFormat: "输出格式：",
    inputGeoJson: "输入 GeoJSON",
    upload: "上传文件",
    clear: "清空",
    placeholder: "在此粘贴 GeoJSON…",
    parsedCount: (n: number) => `已解析 ${n} 个要素`,
    output: (label: string) => `输出 ${label}`,
    downloadExt: (ext: string) => `下载 .${ext}`,
  },
  en: {
    parseInvalid: "Unable to parse GeoJSON, or it contains no features",
    convertFailed: (msg: string) => `Conversion failed: ${msg}`,
    readFailed: "Failed to read the file",
    outputFormat: "Output format:",
    inputGeoJson: "Input GeoJSON",
    upload: "Upload file",
    clear: "Clear",
    placeholder: "Paste GeoJSON here…",
    parsedCount: (n: number) => `${n} features parsed`,
    output: (label: string) => `Output ${label}`,
    downloadExt: (ext: string) => `Download .${ext}`,
  },
};

const SAMPLE = {
  zh: `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "天安门" },
      "geometry": { "type": "Point", "coordinates": [116.3974, 39.9087] }
    },
    {
      "type": "Feature",
      "properties": { "name": "长安街" },
      "geometry": {
        "type": "LineString",
        "coordinates": [[116.3974, 39.9132], [116.4112, 39.9135]]
      }
    }
  ]
}`,
  en: `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "Tiananmen" },
      "geometry": { "type": "Point", "coordinates": [116.3974, 39.9087] }
    },
    {
      "type": "Feature",
      "properties": { "name": "Chang'an Avenue" },
      "geometry": {
        "type": "LineString",
        "coordinates": [[116.3974, 39.9132], [116.4112, 39.9135]]
      }
    }
  ]
}`,
};

const META: Record<Fmt, { label: Record<"zh" | "en", string>; ext: string; mime: string }> = {
  kml: { label: { zh: "KML (Google Earth)", en: "KML (Google Earth)" }, ext: "kml", mime: "application/vnd.google-earth.kml+xml" },
  gpx: { label: { zh: "GPX (轨迹)", en: "GPX (tracks)" }, ext: "gpx", mime: "application/gpx+xml" },
  csv: { label: { zh: "CSV (表格)", en: "CSV (table)" }, ext: "csv", mime: "text/csv" },
};

export function GeoJsonExport() {
  const lang = useLang();
  const t = useT(copy);
  const [text, setText] = useState(SAMPLE[lang]);
  const [fmt, setFmt] = useState<Fmt>("kml");
  const [error, setError] = useState("");

  const fc = useMemo<FeatureCollection | null>(() => {
    const t = text.trim();
    if (!t) {
      setError("");
      return null;
    }
    const r = parseGeoJSON(t);
    if (!r || r.features.length === 0) {
      setError(copy[lang].parseInvalid);
      return null;
    }
    setError("");
    return r;
  }, [text, lang]);

  const output = useMemo(() => {
    if (!fc) return "";
    try {
      if (fmt === "kml") return geojsonToKml(fc);
      if (fmt === "gpx") return geojsonToGpx(fc);
      return geojsonToCsv(fc);
    } catch (e) {
      setError(copy[lang].convertFailed((e as Error).message));
      return "";
    }
  }, [fc, fmt, lang]);

  const download = () => {
    if (!output) return;
    const m = META[fmt];
    downloadText(output, `export.${m.ext}`, m.mime);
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
        <span className="text-sm font-medium text-slate-700">{t.outputFormat}</span>
        {(Object.keys(META) as Fmt[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFmt(f)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              fmt === f
                ? "border-brand-400 bg-brand-50 text-brand-700"
                : "border-slate-200 text-slate-600 hover:border-brand-300"
            }`}
          >
            {META[f].label[lang]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">{t.inputGeoJson}</span>
            <div className="flex gap-3">
              <label className="cursor-pointer text-xs font-medium text-brand-700 transition hover:text-brand-600">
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
              <button
                type="button"
                className="text-xs font-medium text-slate-500 transition hover:text-slate-700"
                onClick={() => setText("")}
              >
                {t.clear}
              </button>
            </div>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            className="input-field font-mono text-xs h-72"
            placeholder={t.placeholder}
          />
          {fc && (
            <p className="text-xs text-slate-500">{t.parsedCount(fc.features.length)}</p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">{t.output(META[fmt].label[lang])}</span>
            <button type="button" className="btn-primary" disabled={!output} onClick={download}>
              {t.downloadExt(META[fmt].ext)}
            </button>
          </div>
          <textarea
            value={output}
            readOnly
            spellCheck={false}
            className="input-field font-mono text-xs h-72"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
