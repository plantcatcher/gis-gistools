"use client";

import { useMemo, useRef, useState } from "react";
import type { FeatureCollection } from "geojson";
import { MapLibreMap } from "@/components/MapLibreMap";
import {
  parseGeoJSON,
  stringifyGeoJSON,
  downloadText,
  readFileAsText,
  geometryStats,
} from "@/lib/geo/geojson-utils";

// 默认示例：北京天安门广场附近的矩形多边形
const SAMPLE_GEOJSON = `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "name": "天安门广场",
        "category": "地标",
        "area_km2": 0.44
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [116.3974, 39.9132],
            [116.4024, 39.9132],
            [116.4024, 39.9082],
            [116.3974, 39.9082],
            [116.3974, 39.9132]
          ]
        ]
      }
    }
  ]
}`;

type Tab = "paste" | "upload";

/** 格式化属性单元格的显示值 */
function formatPropValue(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

export function GeoJsonViewer() {
  const [tab, setTab] = useState<Tab>("paste");
  const [text, setText] = useState(SAMPLE_GEOJSON);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 实时解析 GeoJSON 文本
  const { fc, parseError } = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) return { fc: null as FeatureCollection | null, parseError: "" };
    const result = parseGeoJSON(trimmed);
    if (!result) return { fc: null as FeatureCollection | null, parseError: "无法解析 GeoJSON，请检查 JSON 格式是否正确" };
    if (result.features.length === 0) return { fc: null as FeatureCollection | null, parseError: "GeoJSON 中没有要素" };
    return { fc: result, parseError: "" };
  }, [text]);

  // 几何类型统计
  const stats = useMemo(() => (fc ? geometryStats(fc) : {}), [fc]);
  const featureCount = fc?.features.length ?? 0;

  // 收集所有属性字段（合并不同 feature 的 properties 键）
  const propKeys = useMemo(() => {
    if (!fc) return [];
    const keys = new Set<string>();
    fc.features.forEach((f) => {
      if (f.properties) Object.keys(f.properties).forEach((k) => keys.add(k));
    });
    return Array.from(keys);
  }, [fc]);

  // 格式化（美化缩进）当前文本
  const handleFormat = () => {
    const result = parseGeoJSON(text);
    if (result) {
      setText(stringifyGeoJSON(result));
      return;
    }
    try {
      setText(JSON.stringify(JSON.parse(text), null, 2));
    } catch {
      // 文本非法，无法格式化
    }
  };

  // 下载 GeoJSON
  const handleDownload = () => {
    if (!fc) return;
    downloadText(stringifyGeoJSON(fc), "geojson-export.geojson");
  };

  // 处理上传文件
  const handleFile = async (file: File) => {
    setFileError("");
    const name = file.name.toLowerCase();
    if (!name.endsWith(".geojson") && !name.endsWith(".json")) {
      setFileError("仅支持 .geojson 或 .json 文件");
      return;
    }
    try {
      const content = await readFileAsText(file);
      setText(content);
    } catch {
      setFileError("文件读取失败，请重试");
    }
  };

  return (
    <div className="space-y-5">
      {/* Tab 切换：粘贴文本 / 上传文件 */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
        {(["paste", "upload"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              tab === t ? "bg-white text-brand-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t === "paste" ? "粘贴文本" : "上传文件"}
          </button>
        ))}
      </div>

      {/* 粘贴模式 */}
      {tab === "paste" && (
        <div className="space-y-2">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setText("")}
              className="text-xs font-medium text-slate-500 transition hover:text-slate-700"
            >
              清空
            </button>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="在此粘贴 GeoJSON 文本…"
            spellCheck={false}
            className="input-field font-mono text-xs h-48"
          />
          {parseError && <p className="text-sm text-red-600">{parseError}</p>}
        </div>
      )}

      {/* 上传模式 */}
      {tab === "upload" && (
        <div className="space-y-2">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center transition hover:border-brand-400 hover:bg-brand-50">
            <svg className="h-8 w-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 7.5m0 0L7.5 12M12 7.5V21" />
            </svg>
            <p className="mt-3 text-sm font-medium text-slate-700">点击上传 GeoJSON 文件</p>
            <p className="mt-1 text-xs text-slate-400">支持 .geojson / .json 格式</p>
            <input
              ref={fileInputRef}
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
          {fileError && <p className="text-sm text-red-600">{fileError}</p>}
        </div>
      )}

      {/* 解析结果 */}
      {fc && (
        <div className="space-y-4 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                要素 {featureCount}
              </span>
              {Object.entries(stats).map(([type, count]) => (
                <span key={type} className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {type} {count}
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleFormat}
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                格式化
              </button>
              <button type="button" onClick={handleDownload} className="btn-primary">
                下载 GeoJSON
              </button>
            </div>
          </div>

          <MapLibreMap geojson={fc} />

          {/* 属性表 */}
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">
              属性表（{featureCount} 个要素）
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-slate-500">#</th>
                    {propKeys.map((k) => (
                      <th key={k} className="px-3 py-2 text-left font-medium text-slate-500 whitespace-nowrap">
                        {k}
                      </th>
                    ))}
                    <th className="px-3 py-2 text-left font-medium text-slate-500">geometry</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {fc.features.map((f, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                      {propKeys.map((k) => (
                        <td key={k} className="px-3 py-2 text-slate-700 whitespace-nowrap">
                          {formatPropValue(f.properties?.[k])}
                        </td>
                      ))}
                      <td className="px-3 py-2 text-slate-500 whitespace-nowrap">{f.geometry?.type ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
