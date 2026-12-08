"use client";

// GeoJSON 转 Shapefile：粘贴或上传 GeoJSON，浏览器端生成
// .shp/.shx/.dbf/.prj/.cpg 打包 zip 下载。属性按 UTF-8 编码，
// 中文不乱码（QGIS / ArcGIS Pro 直接可读）。
import { useMemo, useState } from "react";
import type { FeatureCollection } from "geojson";
import { MapLibreMap } from "@/components/MapLibreMap";
import { useLang, useT } from "@/components/LangProvider";
import {
  parseGeoJSON,
  geometryStats,
  readFileAsText,
} from "@/lib/geo/geojson-utils";
import { geojsonToShpZip, downloadBlob, type ShpZipResult } from "@/lib/geo/shp-writer";

const SAMPLE = {
  zh: `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "天安门广场", "city": "北京" },
      "geometry": { "type": "Point", "coordinates": [116.397428, 39.90923] }
    },
    {
      "type": "Feature",
      "properties": { "name": "外滩", "city": "上海" },
      "geometry": { "type": "Point", "coordinates": [121.490317, 31.239693] }
    },
    {
      "type": "Feature",
      "properties": { "name": "示例地块", "area": 12.5 },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [[116.38, 39.9], [116.42, 39.9], [116.42, 39.93], [116.38, 39.93], [116.38, 39.9]]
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
      "properties": { "name": "Tiananmen Square", "city": "Beijing" },
      "geometry": { "type": "Point", "coordinates": [116.397428, 39.90923] }
    },
    {
      "type": "Feature",
      "properties": { "name": "The Bund", "city": "Shanghai" },
      "geometry": { "type": "Point", "coordinates": [121.490317, 31.239693] }
    },
    {
      "type": "Feature",
      "properties": { "name": "Sample parcel", "area": 12.5 },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [[116.38, 39.9], [116.42, 39.9], [116.42, 39.93], [116.38, 39.93], [116.38, 39.9]]
        ]
      }
    }
  ]
}`,
};

const copy = {
  zh: {
    pasteGeojson: "粘贴 GeoJSON",
    uploadFile: "上传文件",
    loadSample: "载入示例",
    clear: "清空",
    pastePlaceholder: "在此粘贴 GeoJSON 内容…",
    uploadClick: "点击上传 .geojson / .json 文件",
    uploadHint: "支持 GeoJSON / JSON 格式，浏览器端转换，数据不上传",
    loadedFile: "已加载文件：",
    convert: "转换为 Shapefile",
    converting: "正在生成 Shapefile…",
    errEmpty: "请输入或上传 GeoJSON 内容",
    errParse: "GeoJSON 解析失败，请检查格式是否正确",
    errNoFeatures: "GeoJSON 中没有任何要素",
    errConvert: "转换失败，请检查输入数据",
    errRead: "文件读取失败，请重试",
    featureCount: (n: number) => `要素 ${n} 个`,
    resultTitle: "转换结果",
    downloadZip: "下载 Shapefile (.zip)",
    layerInfo: (name: string, n: number) => `${name}.shp（${n} 个要素）`,
    droppedInfo: (n: number) => `${n} 个要素因几何为空或类型不支持未写入`,
    noteTitle: "输出说明",
    noteBody:
      "点、线、面要素分别写入 point / line / polygon 图层；Multi* 几何自动拆分或合并为 Shapefile 多部件结构。坐标系按 WGS84 经纬度写入 .prj；属性以 UTF-8 编码并附 .cpg 声明，中文在 QGIS、ArcGIS Pro 中不会乱码。DBF 字段名限 10 个 ASCII 字符，中文属性名会自动改写为 f0、f1…，建议提前把属性名改为英文。",
  },
  en: {
    pasteGeojson: "Paste GeoJSON",
    uploadFile: "Upload file",
    loadSample: "Load sample",
    clear: "Clear",
    pastePlaceholder: "Paste GeoJSON content here…",
    uploadClick: "Click to upload a .geojson / .json file",
    uploadHint: "Supports GeoJSON / JSON. Converted in your browser; data is never uploaded.",
    loadedFile: "Loaded file: ",
    convert: "Convert to Shapefile",
    converting: "Generating Shapefile…",
    errEmpty: "Enter or upload GeoJSON content",
    errParse: "GeoJSON parsing failed. Check that the format is valid.",
    errNoFeatures: "No features found in the GeoJSON",
    errConvert: "Conversion failed. Check the input data.",
    errRead: "Failed to read the file. Please try again.",
    featureCount: (n: number) => `${n} features`,
    resultTitle: "Result",
    downloadZip: "Download Shapefile (.zip)",
    layerInfo: (name: string, n: number) => `${name}.shp (${n} features)`,
    droppedInfo: (n: number) => `${n} features were skipped because their geometry was empty or unsupported`,
    noteTitle: "Output notes",
    noteBody:
      "Point, line and polygon features are written to separate point / line / polygon layers; Multi* geometries are split or merged into Shapefile multi-part structures. Coordinates are written as WGS84 longitude/latitude with a .prj file; attributes are UTF-8 encoded with a .cpg declaration, so non-ASCII text reads correctly in QGIS and ArcGIS Pro. DBF field names are limited to 10 ASCII characters — non-ASCII names are rewritten as f0, f1…, so rename them to English beforehand if needed.",
  },
};

type TabKey = "paste" | "upload";

export function GeoJsonToShp() {
  const lang = useLang();
  const t = useT(copy);
  const [tab, setTab] = useState<TabKey>("paste");
  const [text, setText] = useState(SAMPLE[lang]);
  const [fileName, setFileName] = useState("");
  const [fc, setFc] = useState<FeatureCollection | null>(null);
  const [result, setResult] = useState<ShpZipResult | null>(null);
  const [error, setError] = useState("");
  const [converting, setConverting] = useState(false);

  const stats = useMemo(() => (fc ? geometryStats(fc) : null), [fc]);

  const doConvert = async (input: string) => {
    setError("");
    setResult(null);
    setFc(null);
    if (!input.trim()) {
      setError(t.errEmpty);
      return;
    }
    const parsed = parseGeoJSON(input);
    if (!parsed) {
      setError(t.errParse);
      return;
    }
    if (parsed.features.length === 0) {
      setError(t.errNoFeatures);
      return;
    }
    setFc(parsed);
    setConverting(true);
    try {
      const zipResult = await geojsonToShpZip(parsed);
      if (zipResult.layers.length === 0) {
        setError(t.errConvert);
        return;
      }
      setResult(zipResult);
    } catch {
      setError(t.errConvert);
    } finally {
      setConverting(false);
    }
  };

  const handleFile = async (file: File) => {
    setFileName(file.name);
    try {
      const content = await readFileAsText(file);
      setText(content);
      await doConvert(content);
    } catch {
      setError(t.errRead);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    downloadBlob(result.blob, "shapefile.zip");
  };

  return (
    <div className="space-y-5">
      {/* Tab 切换 */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
        {(["paste", "upload"] as TabKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              tab === key
                ? "bg-white text-brand-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {key === "paste" ? t.pasteGeojson : t.uploadFile}
          </button>
        ))}
      </div>

      {tab === "paste" && (
        <div className="space-y-2">
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setText(SAMPLE[lang])}
              className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
            >
              {t.loadSample}
            </button>
            <button
              type="button"
              onClick={() => {
                setText("");
                setFc(null);
                setResult(null);
                setError("");
              }}
              className="text-xs font-medium text-slate-500 transition hover:text-slate-700"
            >
              {t.clear}
            </button>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.pastePlaceholder}
            spellCheck={false}
            className="input-field font-mono text-xs h-56"
          />
        </div>
      )}

      {tab === "upload" && (
        <div className="space-y-3">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center transition hover:border-brand-400 hover:bg-brand-50">
            <svg className="h-8 w-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 7.5m0 0L7.5 12M12 7.5V21" />
            </svg>
            <p className="mt-3 text-sm font-medium text-slate-700">{t.uploadClick}</p>
            <p className="mt-1 text-xs text-slate-400">{t.uploadHint}</p>
            <input
              type="file"
              accept=".geojson,.json,application/geo+json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = "";
              }}
            />
          </label>
          {fileName && (
            <p className="text-xs text-slate-500">
              {t.loadedFile}
              <span className="font-medium text-slate-700">{fileName}</span>
            </p>
          )}
        </div>
      )}

      {/* 转换按钮 */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => doConvert(text)}
          disabled={converting}
          className="btn-primary disabled:opacity-50"
        >
          {converting ? t.converting : t.convert}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      {/* 结果 */}
      {fc && (
        <div className="space-y-4 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {t.featureCount(fc.features.length)}
              </span>
              {stats &&
                Object.entries(stats).map(([type, n]) => (
                  <span
                    key={type}
                    className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700"
                  >
                    {type} × {n}
                  </span>
                ))}
            </div>
            {result && (
              <button type="button" onClick={handleDownload} className="btn-primary">
                {t.downloadZip}
              </button>
            )}
          </div>

          {result && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-medium text-emerald-800">{t.resultTitle}</p>
              <ul className="mt-2 space-y-1">
                {result.layers.map((l) => (
                  <li key={l.name} className="font-mono text-xs text-emerald-700">
                    {t.layerInfo(l.name, l.count)}
                  </li>
                ))}
              </ul>
              {result.dropped > 0 && (
                <p className="mt-2 text-xs text-amber-600">{t.droppedInfo(result.dropped)}</p>
              )}
            </div>
          )}

          <MapLibreMap geojson={fc} />

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">{t.noteTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{t.noteBody}</p>
          </div>
        </div>
      )}
    </div>
  );
}
