"use client";

import { useMemo, useRef, useState } from "react";
import type { FeatureCollection } from "geojson";
import { MapLibreMap } from "@/components/MapLibreMap";
import {
  downloadText,
  readFileAsArrayBuffer,
  geometryStats,
  stringifyGeoJSON,
} from "@/lib/geo/geojson-utils";
import { useT } from "@/components/LangProvider";

const copy = {
  zh: {
    onlyShpZip: "仅支持 .shp 或 .zip 文件（zip 内需包含 shp + dbf + shx）",
    noFeatures: "解析成功，但未发现任何要素",
    parseFailed: "Shapefile 解析失败，请确认文件完整（shp / dbf / shx 齐全）且 zip 未损坏",
    selected: (name: string) => `已选择：${name}`,
    dropHint: "拖拽 .shp 或 .zip 文件到此处",
    supportedHint: "支持单文件 .shp，或包含 shp + dbf + shx 的 .zip 压缩包",
    chooseFile: "选择文件",
    parsing: "正在解析 Shapefile，请稍候…",
    parseSuccess: (n: number) => `解析成功，共 ${n} 个要素`,
    featureCount: (n: number) => `要素 ${n}`,
    exportGeoJson: "导出为 GeoJSON",
    attributeTable: (n: number) => `属性表（${n} 个要素）`,
  },
  en: {
    onlyShpZip: "Only .shp or .zip files are supported (zip must contain shp + dbf + shx)",
    noFeatures: "Parsed successfully, but no features were found",
    parseFailed: "Failed to parse the Shapefile. Make sure the file is complete (shp / dbf / shx) and the zip is not damaged.",
    selected: (name: string) => `Selected: ${name}`,
    dropHint: "Drag a .shp or .zip file here",
    supportedHint: "Supports a single .shp file, or a .zip containing shp + dbf + shx",
    chooseFile: "Choose file",
    parsing: "Parsing Shapefile, please wait…",
    parseSuccess: (n: number) => `Parsed successfully, ${n} features in total`,
    featureCount: (n: number) => `${n} features`,
    exportGeoJson: "Export as GeoJSON",
    attributeTable: (n: number) => `Attribute table (${n} features)`,
  },
};

/** 格式化属性单元格的显示值 */
function formatPropValue(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

export function ShapefileViewer() {
  const t = useT(copy);
  const [fc, setFc] = useState<FeatureCollection | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // 解析 shapefile
  const handleFile = async (file: File) => {
    setError("");
    const name = file.name.toLowerCase();
    if (!name.endsWith(".shp") && !name.endsWith(".zip")) {
      setError(t.onlyShpZip);
      return;
    }
    setLoading(true);
    setFc(null);
    setFileName(file.name);
    try {
      const buffer = await readFileAsArrayBuffer(file);
      // 动态导入 shpjs 以避免 SSR 问题
      const shp = (await import("shpjs")).default;
      const result = await shp(buffer);
      // shpjs 可能返回单个 FeatureCollection 或数组（zip 含多个 shapefile），统一合并
      const collections = Array.isArray(result) ? result : [result];
      const merged: FeatureCollection = {
        type: "FeatureCollection",
        features: collections.flatMap((c) => c.features ?? []),
      };
      if (merged.features.length === 0) {
        setError(t.noFeatures);
      } else {
        setFc(merged);
      }
    } catch {
      setError(t.parseFailed);
    } finally {
      setLoading(false);
    }
  };

  // 导出为 GeoJSON
  const handleExport = () => {
    if (!fc) return;
    const base = fileName.replace(/\.(shp|zip)$/i, "") || "shapefile";
    downloadText(stringifyGeoJSON(fc), `${base}.geojson`);
  };

  return (
    <div className="space-y-5">
      {/* 拖拽 / 点击上传区 */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-12 text-center transition ${
          dragOver ? "border-brand-400 bg-brand-50" : "border-slate-300 bg-slate-50"
        }`}
      >
        <svg className="h-10 w-10 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 7.5m0 0L7.5 12M12 7.5V21" />
        </svg>
        <p className="mt-3 text-sm font-medium text-slate-700">
          {fileName ? t.selected(fileName) : t.dropHint}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {t.supportedHint}
        </p>
        <label className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
          {t.chooseFile}
          <input
            ref={fileInputRef}
            type="file"
            accept=".shp,.zip"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {/* 状态提示 */}
      {loading && (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <svg className="h-4 w-4 animate-spin text-brand-600" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          {t.parsing}
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!loading && !error && fc && (
        <p className="text-sm text-green-600">{t.parseSuccess(featureCount)}</p>
      )}

      {/* 解析结果 */}
      {fc && (
        <div className="space-y-4 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {t.featureCount(featureCount)}
              </span>
              {Object.entries(stats).map(([type, count]) => (
                <span key={type} className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {type} {count}
                </span>
              ))}
            </div>
            <button type="button" onClick={handleExport} className="btn-primary">
              {t.exportGeoJson}
            </button>
          </div>

          <MapLibreMap geojson={fc} />

          {/* 属性表 */}
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">
              {t.attributeTable(featureCount)}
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
