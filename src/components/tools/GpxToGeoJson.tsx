"use client";

// GPX 转 GeoJSON 组件：支持粘贴 GPX 或上传 .gpx 文件，
// 使用 @tmcw/togeojson 在浏览器端完成转换，结果可预览、复制、下载。
import { useMemo, useState } from "react";
import { gpx } from "@tmcw/togeojson";
import type { FeatureCollection, GeoJSON } from "geojson";
import { MapLibreMap } from "@/components/MapLibreMap";
import {
  stringifyGeoJSON,
  downloadText,
  geometryStats,
  toFeatureCollection,
  readFileAsText,
} from "@/lib/geo/geojson-utils";

// 默认 GPX 示例：一段轨迹 trk 带 trkseg/trkpt
const DEFAULT_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx xmlns="http://www.topografix.com/GPX/1/1" version="1.1" creator="GIS工具箱">
  <trk>
    <name>示例轨迹</name>
    <trkseg>
      <trkpt lat="39.90923" lon="116.397428"><ele>50</ele></trkpt>
      <trkpt lat="39.91000" lon="116.40000"><ele>52</ele></trkpt>
      <trkpt lat="39.91100" lon="116.40300"><ele>55</ele></trkpt>
      <trkpt lat="39.91200" lon="116.40600"><ele>53</ele></trkpt>
    </trkseg>
  </trk>
</gpx>`;

type TabKey = "paste" | "upload";

export function GpxToGeoJson() {
  const [tab, setTab] = useState<TabKey>("paste");
  const [text, setText] = useState(DEFAULT_GPX);
  const [result, setResult] = useState<FeatureCollection | null>(null);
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

  /** 执行 GPX → GeoJSON 转换 */
  const convert = (input: string) => {
    setError("");
    if (!input.trim()) {
      setError("请输入或上传 GPX 内容");
      setResult(null);
      return;
    }
    try {
      // DOMParser 是浏览器 API，仅在事件处理函数中调用
      const dom = new DOMParser().parseFromString(input, "text/xml");
      // 检测 XML 解析错误
      if (dom.querySelector("parsererror")) {
        throw new Error("XML 解析失败，请检查 GPX 格式是否正确");
      }
      const converted = gpx(dom);
      const fc = toFeatureCollection(converted as unknown as GeoJSON);
      if (fc.features.length === 0) {
        throw new Error("未在 GPX 中找到任何轨迹（trk / rte / wpt）");
      }
      setResult(fc);
    } catch (e) {
      setError(e instanceof Error ? e.message : "GPX 转换失败，请检查输入");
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
      setError("文件读取失败，请重试");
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
      setError("复制失败，请手动选择文本复制");
    }
  };

  return (
    <div className="space-y-5">
      {/* Tab 切换：粘贴 / 上传 */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
        {(["paste", "upload"] as TabKey[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              tab === t
                ? "bg-white text-brand-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t === "paste" ? "粘贴 GPX" : "上传文件"}
          </button>
        ))}
      </div>

      {/* 输入区 */}
      {tab === "paste" ? (
        <div className="space-y-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="在此粘贴 GPX XML 内容..."
            className="input-field font-mono text-xs h-48"
          />
          <button type="button" onClick={handleConvert} className="btn-primary">
            转换为 GeoJSON
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-brand-400 hover:bg-brand-50">
            <span className="text-sm font-medium text-slate-700">
              点击上传 .gpx 文件
            </span>
            <span className="mt-1 text-xs text-slate-400">
              支持 GPX 格式，浏览器端解析，数据不上传
            </span>
            <input
              type="file"
              accept=".gpx,application/gpx+xml,text/xml,application/xml"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </label>
          {fileName && (
            <p className="text-xs text-slate-500">
              已加载文件：<span className="font-medium text-slate-700">{fileName}</span>
            </p>
          )}
        </div>
      )}

      {/* 错误提示 */}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* 转换结果 */}
      {result && (
        <div className="space-y-4">
          {/* 统计信息 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              要素 {result.features.length} 个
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

          {/* 地图预览 */}
          <MapLibreMap geojson={result} />

          {/* GeoJSON 文本 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700">转换结果</p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
                >
                  {copied ? "已复制" : "复制"}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-700"
                >
                  下载 GeoJSON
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
