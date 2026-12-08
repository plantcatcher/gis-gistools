"use client";

// CSV 转 GeoJSON 组件：支持粘贴 CSV 或上传 .csv / .txt 文件，
// 在浏览器端将含经纬度的 CSV 数据转换为 GeoJSON Point 要素，结果可预览、复制、下载。
import { useMemo, useState } from "react";
import type { FeatureCollection } from "geojson";
import { MapLibreMap } from "@/components/MapLibreMap";
import { useLang, useT } from "@/components/LangProvider";
import {
  stringifyGeoJSON,
  downloadText,
  geometryStats,
  readFileAsText,
} from "@/lib/geo/geojson-utils";

// 默认 CSV 示例：包含 name / lng / lat / population
const SAMPLE_CSV = {
  zh: `name,lng,lat,population
天安门,116.404,39.915,100
外滩,121.474,31.230,200
西湖,120.155,30.274,150`,
  en: `name,lng,lat,population
Tiananmen,116.404,39.915,100
The Bund,121.474,31.230,200
West Lake,120.155,30.274,150`,
};

// 经度列名候选（自动检测时按顺序匹配表头）
const LNG_CANDIDATES = ["lng", "lon", "longitude", "long", "经度", "x"];
// 纬度列名候选
const LAT_CANDIDATES = ["lat", "latitude", "纬度", "y"];

const copy = {
  zh: {
    pasteCsv: "粘贴 CSV",
    uploadFile: "上传文件",
    pastePlaceholder: "在此粘贴 CSV 文本，第一行为表头...",
    uploadClick: "点击上传 .csv / .txt 文件",
    uploadHint: "支持 CSV 格式，浏览器端解析，数据不上传",
    loadedFile: "已加载文件：",
    lngColumnLabel: "经度列名",
    latColumnLabel: "纬度列名",
    columnHint:
      "留空或填写不匹配时，将自动从表头检测（lng / lon / longitude / 经度 等）。",
    convert: "转换为 GeoJSON",
    errEmpty: "请输入或上传 CSV 内容",
    errTooFewLines: "CSV 至少需要一行表头和一行数据",
    errNoLng:
      "未找到经度列，请在配置中手动指定列名（自动检测 lng / lon / longitude / 经度）",
    errNoLat:
      "未找到纬度列，请在配置中手动指定列名（自动检测 lat / latitude / 纬度）",
    errBadNumber: (line: number, lng: string, lat: string) =>
      `第 ${line} 行经纬度无法解析为数字（经度="${lng}", 纬度="${lat}"）`,
    errOutOfRange: (line: number) =>
      `第 ${line} 行经纬度超出范围（经度需 -180~180，纬度需 -90~90）`,
    errConvert: "CSV 转换失败，请检查输入",
    errRead: "文件读取失败，请重试",
    errCopy: "复制失败，请手动选择文本复制",
    featureCount: (n: number) => `要素 ${n} 个`,
    extraFieldsLabel: "属性字段：",
    resultTitle: "转换结果",
    copied: "已复制",
    copy: "复制",
    download: "下载 GeoJSON",
  },
  en: {
    pasteCsv: "Paste CSV",
    uploadFile: "Upload file",
    pastePlaceholder: "Paste CSV text here; the first row is the header...",
    uploadClick: "Click to upload a .csv / .txt file",
    uploadHint: "Supports CSV. Parsed in your browser; data is never uploaded.",
    loadedFile: "Loaded file: ",
    lngColumnLabel: "Longitude column",
    latColumnLabel: "Latitude column",
    columnHint:
      "If left blank or unmatched, columns are detected automatically from the header (lng / lon / longitude / x, etc.).",
    convert: "Convert to GeoJSON",
    errEmpty: "Enter or upload CSV content",
    errTooFewLines: "CSV needs at least one header row and one data row",
    errNoLng:
      "No longitude column found. Set the column name manually in the options (auto-detects lng / lon / longitude / x).",
    errNoLat:
      "No latitude column found. Set the column name manually in the options (auto-detects lat / latitude / y).",
    errBadNumber: (line: number, lng: string, lat: string) =>
      `Row ${line}: coordinates are not numeric (longitude="${lng}", latitude="${lat}")`,
    errOutOfRange: (line: number) =>
      `Row ${line}: coordinates out of range (longitude must be -180~180, latitude -90~90)`,
    errConvert: "CSV conversion failed. Check the input.",
    errRead: "Failed to read the file. Please try again.",
    errCopy: "Copy failed. Select the text and copy it manually.",
    featureCount: (n: number) => `${n} features`,
    extraFieldsLabel: "Properties:",
    resultTitle: "Result",
    copied: "Copied",
    copy: "Copy",
    download: "Download GeoJSON",
  },
};

type TabKey = "paste" | "upload";

/**
 * 解析单行 CSV，支持双引号包裹的字段（如 "hello, world" 作为一个字段），
 * 同时支持双引号内用 "" 转义的双引号字符。不依赖第三方库。
 */
function parseCSVLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (inQuotes) {
      if (char === '"') {
        // 连续两个双引号 -> 转义为一个双引号字符
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        fields.push(current);
        current = "";
      } else {
        current += char;
      }
    }
  }
  // 压入最后一个字段
  fields.push(current);
  return fields;
}

/** 在表头中按候选名自动检测列名（大小写不敏感、去除空白） */
function detectColumn(headers: string[], candidates: string[]): string | null {
  const normalized = headers.map((h) => h.trim().toLowerCase());
  for (const c of candidates) {
    const idx = normalized.indexOf(c.toLowerCase());
    if (idx !== -1) return headers[idx];
  }
  return null;
}

export function CsvToGeoJson() {
  const lang = useLang();
  const t = useT(copy);
  const [tab, setTab] = useState<TabKey>("paste");
  const [text, setText] = useState(SAMPLE_CSV[lang]);
  const [lngColumn, setLngColumn] = useState("lng");
  const [latColumn, setLatColumn] = useState("lat");
  const [result, setResult] = useState<FeatureCollection | null>(null);
  const [extraFields, setExtraFields] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [fileName, setFileName] = useState("");

  // 格式化输出文本与统计信息
  const resultText = useMemo(
    () => (result ? stringifyGeoJSON(result) : ""),
    [result]
  );
  const stats = useMemo(
    () => (result ? geometryStats(result) : null),
    [result]
  );

  /** 解析 CSV 列名（优先使用用户指定，否则自动检测） */
  const resolveColumns = (headers: string[]) => {
    const prefLng = lngColumn.trim();
    const prefLat = latColumn.trim();
    // 用户手动指定的列名若存在于表头则优先使用
    const lngName =
      prefLng && headers.some((h) => h.trim() === prefLng)
        ? prefLng
        : detectColumn(headers, LNG_CANDIDATES);
    const latName =
      prefLat && headers.some((h) => h.trim() === prefLat)
        ? prefLat
        : detectColumn(headers, LAT_CANDIDATES);

    // 回填检测到的列名，便于用户确认
    if (lngName && lngName !== prefLng) setLngColumn(lngName);
    if (latName && latName !== prefLat) setLatColumn(latName);

    return { lngName, latName };
  };

  /** 执行 CSV → GeoJSON 转换 */
  const convert = (input: string) => {
    setError("");
    setResult(null);
    setExtraFields([]);

    if (!input.trim()) {
      setError(t.errEmpty);
      return;
    }

    try {
      // 按行拆分，过滤空行
      const lines = input
        .split(/\r?\n/)
        .map((l) => l)
        .filter((l) => l.trim() !== "");

      if (lines.length < 2) {
        throw new Error(t.errTooFewLines);
      }

      const headers = parseCSVLine(lines[0]);
      const { lngName, latName } = resolveColumns(headers);

      if (!lngName) {
        throw new Error(t.errNoLng);
      }
      if (!latName) {
        throw new Error(t.errNoLat);
      }

      const lngIdx = headers.indexOf(lngName);
      const latIdx = headers.indexOf(latName);

      const features: FeatureCollection["features"] = [];
      for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        // 将每行所有字段按表头组装为 properties
        const properties: Record<string, string> = {};
        headers.forEach((h, idx) => {
          properties[h] = values[idx] ?? "";
        });

        const lng = Number(properties[lngName]);
        const lat = Number(properties[latName]);
        if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
          throw new Error(
            t.errBadNumber(i + 1, properties[lngName], properties[latName])
          );
        }
        if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
          throw new Error(t.errOutOfRange(i + 1));
        }

        features.push({
          type: "Feature",
          properties,
          geometry: { type: "Point", coordinates: [lng, lat] },
        });
      }

      const fc: FeatureCollection = {
        type: "FeatureCollection",
        features,
      };
      setResult(fc);
      // 记录除经纬度外的其他字段
      setExtraFields(headers.filter((h) => h !== lngName && h !== latName));
    } catch (e) {
      setError(e instanceof Error ? e.message : t.errConvert);
      setResult(null);
    }
  };

  const handleConvert = () => convert(text);

  /** 处理文件上传：读取后自动转换 */
  const handleFile = async (file: File) => {
    setFileName(file.name);
    try {
      const content = await readFileAsText(file);
      setText(content);
      convert(content);
    } catch {
      setError(t.errRead);
      setResult(null);
    }
  };

  const handleDownload = () => {
    if (result) {
      downloadText(resultText, "converted.geojson", "application/json");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError(t.errCopy);
    }
  };

  return (
    <div className="space-y-5">
      {/* Tab 切换：粘贴 / 上传 */}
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
            {key === "paste" ? t.pasteCsv : t.uploadFile}
          </button>
        ))}
      </div>

      {/* 输入区 */}
      {tab === "paste" ? (
        <div className="space-y-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.pastePlaceholder}
            className="input-field font-mono text-xs h-48"
          />
        </div>
      ) : (
        <div className="space-y-3">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-brand-400 hover:bg-brand-50">
            <span className="text-sm font-medium text-slate-700">
              {t.uploadClick}
            </span>
            <span className="mt-1 text-xs text-slate-400">
              {t.uploadHint}
            </span>
            <input
              type="file"
              accept=".csv,.txt,text/csv,text/plain"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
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

      {/* 列名配置区 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor="csv-lng-col"
            className="text-xs font-medium text-slate-600"
          >
            {t.lngColumnLabel}
          </label>
          <input
            id="csv-lng-col"
            type="text"
            value={lngColumn}
            onChange={(e) => setLngColumn(e.target.value)}
            placeholder="lng"
            className="input-field"
          />
        </div>
        <div className="space-y-1">
          <label
            htmlFor="csv-lat-col"
            className="text-xs font-medium text-slate-600"
          >
            {t.latColumnLabel}
          </label>
          <input
            id="csv-lat-col"
            type="text"
            value={latColumn}
            onChange={(e) => setLatColumn(e.target.value)}
            placeholder="lat"
            className="input-field"
          />
        </div>
      </div>
      <p className="text-xs text-slate-400">
        {t.columnHint}
      </p>

      <button type="button" onClick={handleConvert} className="btn-primary">
        {t.convert}
      </button>

      {/* 错误提示 */}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* 转换结果 */}
      {result && (
        <div className="space-y-4">
          {/* 统计信息 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {t.featureCount(result.features.length)}
            </span>
            {stats &&
              Object.entries(stats).map(([type, count]) => (
                <span
                  key={type}
                  className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                >
                  {type} × {count}
                </span>
              ))}
          </div>

          {/* 其他字段列表 */}
          {extraFields.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">{t.extraFieldsLabel}</span>
              {extraFields.map((f) => (
                <span
                  key={f}
                  className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                >
                  {f}
                </span>
              ))}
            </div>
          )}

          {/* 地图预览 */}
          <MapLibreMap geojson={result} />

          {/* GeoJSON 文本 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700">{t.resultTitle}</p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
                >
                  {copied ? t.copied : t.copy}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-700"
                >
                  {t.download}
                </button>
              </div>
            </div>
            <pre className="max-h-96 overflow-x-auto overflow-y-auto rounded-lg bg-slate-50 p-4 text-xs">
              {resultText}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
