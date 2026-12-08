"use client";

// TopoJSON 转 GeoJSON 组件：支持粘贴 TopoJSON 或上传 .topojson / .json 文件，
// 使用 topojson-client 在浏览器端完成转换，结果可预览、复制、下载。
import { useMemo, useState } from "react";
import { feature } from "topojson-client";
import type { FeatureCollection, GeoJSON } from "geojson";
import type { Topology } from "topojson-specification";
import { MapLibreMap } from "@/components/MapLibreMap";
import { useLang, useT } from "@/components/LangProvider";
import {
  stringifyGeoJSON,
  downloadText,
  geometryStats,
  toFeatureCollection,
  readFileAsText,
} from "@/lib/geo/geojson-utils";

// 默认 TopoJSON 示例：一个包含简单 Polygon 的 Topology（北京天安门附近矩形）
const SAMPLE_TOPOJSON = {
  zh: `{
  "type": "Topology",
  "objects": {
    "example": {
      "type": "GeometryCollection",
      "geometries": [
        {
          "type": "Polygon",
          "arcs": [[0]],
          "properties": { "name": "示例多边形" }
        }
      ]
    }
  },
  "arcs": [
    [[116.39, 39.90], [116.42, 39.90], [116.42, 39.92], [116.39, 39.92], [116.39, 39.90]]
  ]
}`,
  en: `{
  "type": "Topology",
  "objects": {
    "example": {
      "type": "GeometryCollection",
      "geometries": [
        {
          "type": "Polygon",
          "arcs": [[0]],
          "properties": { "name": "Sample polygon" }
        }
      ]
    }
  },
  "arcs": [
    [[116.39, 39.90], [116.42, 39.90], [116.42, 39.92], [116.39, 39.92], [116.39, 39.90]]
  ]
}`,
};

const copy = {
  zh: {
    pasteTopoJson: "粘贴 TopoJSON",
    uploadFile: "上传文件",
    pastePlaceholder: "在此粘贴 TopoJSON 文本...",
    convert: "转换为 GeoJSON",
    uploadClick: "点击上传 .topojson / .json 文件",
    uploadHint: "支持 TopoJSON 格式，浏览器端解析，数据不上传",
    loadedFile: "已加载文件：",
    errEmpty: "请输入或上传 TopoJSON 内容",
    errNoGeometries: (key: string) => `对象 "${key}" 中未找到任何几何图形`,
    errConvertObject: (key: string) =>
      `对象 "${key}" 转换失败，请检查 TopoJSON`,
    errNotJson: "无法解析为 JSON 对象",
    errNotTopoJson: '不是合法的 TopoJSON，需要包含 type:"Topology" 和 objects 属性',
    errNoObjects: "TopoJSON 的 objects 中没有可转换的对象",
    errParse: "TopoJSON 解析失败，请检查输入",
    errRead: "文件读取失败，请重试",
    errCopy: "复制失败，请手动选择文本复制",
    selectObject: "选择对象",
    objectCount: (n: number) => `共 ${n} 个对象`,
    featureCount: (n: number) => `要素 ${n} 个`,
    resultTitle: "转换结果",
    copied: "已复制",
    copy: "复制",
    download: "下载 GeoJSON",
  },
  en: {
    pasteTopoJson: "Paste TopoJSON",
    uploadFile: "Upload file",
    pastePlaceholder: "Paste TopoJSON text here...",
    convert: "Convert to GeoJSON",
    uploadClick: "Click to upload a .topojson / .json file",
    uploadHint: "Supports TopoJSON. Parsed in your browser; data is never uploaded.",
    loadedFile: "Loaded file: ",
    errEmpty: "Enter or upload TopoJSON content",
    errNoGeometries: (key: string) => `No geometries found in object "${key}"`,
    errConvertObject: (key: string) =>
      `Failed to convert object "${key}". Check the TopoJSON.`,
    errNotJson: "Could not parse as a JSON object",
    errNotTopoJson:
      'Not valid TopoJSON: requires a type of "Topology" and an objects property',
    errNoObjects: "The TopoJSON objects contain nothing to convert",
    errParse: "TopoJSON parsing failed. Check the input.",
    errRead: "Failed to read the file. Please try again.",
    errCopy: "Copy failed. Select the text and copy it manually.",
    selectObject: "Select object",
    objectCount: (n: number) => `${n} objects`,
    featureCount: (n: number) => `${n} features`,
    resultTitle: "Result",
    copied: "Copied",
    copy: "Copy",
    download: "Download GeoJSON",
  },
};

type TabKey = "paste" | "upload";

export function TopoJsonToGeoJson() {
  const lang = useLang();
  const t = useT(copy);
  const [tab, setTab] = useState<TabKey>("paste");
  const [text, setText] = useState(SAMPLE_TOPOJSON[lang]);
  const [topology, setTopology] = useState<Topology | null>(null);
  const [objectKeys, setObjectKeys] = useState<string[]>([]);
  const [selectedKey, setSelectedKey] = useState("");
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

  /** 将指定 object 转换为 GeoJSON FeatureCollection */
  const convertObject = (topo: Topology, key: string) => {
    try {
      // feature() 返回单个 Feature 或 FeatureCollection，统一归一化
      const converted = feature(topo, topo.objects[key]);
      const fc = toFeatureCollection(converted as unknown as GeoJSON);
      if (fc.features.length === 0) {
        throw new Error(t.errNoGeometries(key));
      }
      setResult(fc);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : t.errConvertObject(key)
      );
      setResult(null);
    }
  };

  /** 解析 TopoJSON 文本并转换第一个 object */
  const parseAndConvert = (input: string, key?: string) => {
    setError("");
    setResult(null);
    setTopology(null);
    setObjectKeys([]);
    setSelectedKey("");

    if (!input.trim()) {
      setError(t.errEmpty);
      return;
    }

    try {
      const parsed: unknown = JSON.parse(input);
      if (!parsed || typeof parsed !== "object") {
        throw new Error(t.errNotJson);
      }
      const topo = parsed as Topology;
      // 校验是否为合法 TopoJSON
      if (topo.type !== "Topology" || !topo.objects) {
        throw new Error(t.errNotTopoJson);
      }
      const keys = Object.keys(topo.objects);
      if (keys.length === 0) {
        throw new Error(t.errNoObjects);
      }
      // 自动选择第一个 object（或用户指定的 key）
      const useKey = key && keys.includes(key) ? key : keys[0];
      setTopology(topo);
      setObjectKeys(keys);
      setSelectedKey(useKey);
      convertObject(topo, useKey);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : t.errParse
      );
      setResult(null);
    }
  };

  const handleConvert = () => parseAndConvert(text);

  /** 切换要转换的 object */
  const handleObjectChange = (key: string) => {
    setSelectedKey(key);
    if (topology) {
      convertObject(topology, key);
    }
  };

  /** 处理文件上传：读取后自动转换 */
  const handleFile = async (file: File) => {
    setFileName(file.name);
    try {
      const content = await readFileAsText(file);
      setText(content);
      parseAndConvert(content);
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
            {key === "paste" ? t.pasteTopoJson : t.uploadFile}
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
          <button type="button" onClick={handleConvert} className="btn-primary">
            {t.convert}
          </button>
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
              accept=".topojson,.json,application/json,text/json"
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

      {/* 错误提示 */}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* 转换结果 */}
      {result && (
        <div className="space-y-4">
          {/* 多 object 选择器 */}
          {objectKeys.length > 1 && (
            <div className="flex items-center gap-3">
              <label
                htmlFor="topo-object-select"
                className="text-sm font-medium text-slate-700"
              >
                {t.selectObject}
              </label>
              <select
                id="topo-object-select"
                value={selectedKey}
                onChange={(e) => handleObjectChange(e.target.value)}
                className="input-field max-w-xs"
              >
                {objectKeys.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              <span className="text-xs text-slate-400">
                {t.objectCount(objectKeys.length)}
              </span>
            </div>
          )}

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
