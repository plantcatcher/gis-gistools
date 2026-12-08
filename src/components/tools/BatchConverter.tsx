"use client";

import { useRef, useState } from "react";
import { convertAll, type CoordSystem } from "@/lib/coord";
import { downloadText, readFileAsText } from "@/lib/geo";
import { useLang, useT } from "@/components/LangProvider";

// 坐标系选项
const systems: { key: CoordSystem; label: string; desc: Record<"zh" | "en", string> }[] = [
  { key: "WGS84", label: "WGS84", desc: { zh: "GPS · 国际标准", en: "GPS · international standard" } },
  { key: "GCJ02", label: "GCJ02", desc: { zh: "国测局 · 高德 · 腾讯", en: "State Bureau of Surveying · Amap · Tencent" } },
  { key: "BD09", label: "BD09", desc: { zh: "百度地图", en: "Baidu Maps" } },
];

// 默认示例 CSV
const SAMPLE_CSV = {
  zh: `name,lng,lat
天安门,116.404,39.915
外滩,121.474,31.230
西湖,120.155,30.274`,
  en: `name,lng,lat
Tiananmen Square,116.404,39.915
The Bund,121.474,31.230
West Lake,120.155,30.274`,
};

const copy = {
  zh: {
    pasteCsv: "粘贴 CSV",
    uploadFile: "上传文件",
    loadSample: "载入示例",
    clear: "清空",
    pastePlaceholder: "第一行为表头，逗号分隔，包含经纬度列，例如：\nname,lng,lat\n天安门,116.404,39.915",
    uploadHint: "点击上传 Excel / CSV / TXT 文件",
    uploadNote: "支持 .xlsx / .xls / .csv / .txt 格式，第一行为表头，Excel 读取第一个工作表",
    loadedFile: "已载入文件：",
    fromSystem: "源坐标系",
    toSystem: "目标坐标系",
    lngCol: "经度列名",
    latCol: "纬度列名",
    convert: "开始转换",
    total: (n: number) => `总计 ${n}`,
    success: (n: number) => `成功 ${n}`,
    failed: (n: number) => `失败 ${n}`,
    downloadCsv: "下载 CSV",
    downloadXlsx: "下载 Excel",
    systemOption: (label: string, desc: string) => `${label}（${desc}）`,
    previewTitle: (n: number, full: boolean) => `结果预览（前 ${n} 行${full ? "，完整结果请下载" : ""}）`,
    errFileType: "仅支持 .xlsx / .xls / .csv / .txt 文件",
    errExcelParse: "Excel 文件解析失败，请确认文件未损坏",
    errFileRead: "文件读取失败，请重试",
    errNoData: "请输入或上传 CSV 数据",
    errNoRows: "CSV 至少需要表头行和一行数据",
    errNoLngCol: (col: string, headers: string) => `找不到经度列「${col}」，请检查列名。当前表头：${headers}`,
    errNoLatCol: (col: string, headers: string) => `找不到纬度列「${col}」，请检查列名。当前表头：${headers}`,
    errEmptyCoord: "经纬度为空",
    errNotNumber: "经纬度非数字",
    errLngRange: "经度超出范围",
    errLatRange: "纬度超出范围",
  },
  en: {
    pasteCsv: "Paste CSV",
    uploadFile: "Upload file",
    loadSample: "Load sample",
    clear: "Clear",
    pastePlaceholder: "The first row is a header, comma-separated, including longitude and latitude columns, e.g.:\nname,lng,lat\nTiananmen Square,116.404,39.915",
    uploadHint: "Click to upload an Excel / CSV / TXT file",
    uploadNote: "Supports .xlsx / .xls / .csv / .txt; the first row is a header, the first Excel sheet is read",
    loadedFile: "Loaded file: ",
    fromSystem: "Source coordinate system",
    toSystem: "Target coordinate system",
    lngCol: "Longitude column",
    latCol: "Latitude column",
    convert: "Convert",
    total: (n: number) => `Total ${n}`,
    success: (n: number) => `Success ${n}`,
    failed: (n: number) => `Failed ${n}`,
    downloadCsv: "Download CSV",
    downloadXlsx: "Download Excel",
    systemOption: (label: string, desc: string) => `${label} (${desc})`,
    previewTitle: (n: number, full: boolean) => `Result preview (first ${n} rows${full ? "; download for full results" : ""})`,
    errFileType: "Only .xlsx / .xls / .csv / .txt files are supported",
    errExcelParse: "Failed to parse the Excel file; make sure it is not corrupted",
    errFileRead: "Failed to read file; please try again",
    errNoData: "Please enter or upload CSV data",
    errNoRows: "CSV must contain a header row and at least one data row",
    errNoLngCol: (col: string, headers: string) => `Longitude column "${col}" not found; please check the column name. Current headers: ${headers}`,
    errNoLatCol: (col: string, headers: string) => `Latitude column "${col}" not found; please check the column name. Current headers: ${headers}`,
    errEmptyCoord: "Longitude or latitude is empty",
    errNotNumber: "Longitude or latitude is not a number",
    errLngRange: "Longitude out of range",
    errLatRange: "Latitude out of range",
  },
};

type Tab = "paste" | "upload";

/** 单行转换结果 */
type RowResult = {
  original: string[]; // 原始单元格
  convertedLng: number | null; // 转换后经度
  convertedLat: number | null; // 转换后纬度
  ok: boolean; // 是否转换成功
  error: string; // 失败原因
};

/** 完整转换结果 */
type ConvertResult = {
  headers: string[]; // 原始表头
  outHeaders: string[]; // 输出表头（原始 + 转换列）
  rows: RowResult[];
  total: number;
  success: number;
  failed: number;
  csv: string; // 完整输出 CSV
};

/**
 * 解析 CSV 文本为二维数组。
 * 支持双引号包裹的字段（含逗号、换行）以及双引号转义（""）。
 * 不依赖第三方库。
 */
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        // 两个连续双引号表示一个字面双引号
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\n") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else if (ch === "\r") {
        // 忽略 \r，统一按 \n 处理换行
      } else {
        field += ch;
      }
    }
  }
  // 处理最后一行（无换行结尾）
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** CSV 字段转义：含逗号、双引号、换行时用双引号包裹 */
function escapeCSVField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}

export function BatchConverter() {
  const lang = useLang();
  const t = useT(copy);
  const [tab, setTab] = useState<Tab>("paste");
  const [text, setText] = useState(SAMPLE_CSV[lang]);
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");
  // Excel 上传时直接缓存解析出的二维数组，转换时优先使用
  const [excelRows, setExcelRows] = useState<string[][] | null>(null);

  const [from, setFrom] = useState<CoordSystem>("WGS84");
  const [to, setTo] = useState<CoordSystem>("GCJ02");
  const [lngCol, setLngCol] = useState("lng");
  const [latCol, setLatCol] = useState("lat");

  const [result, setResult] = useState<ConvertResult | null>(null);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理文件上传：Excel 用 SheetJS 解析第一个工作表为二维数组，CSV/TXT 按文本读取
  const handleFile = async (file: File) => {
    setFileError("");
    const name = file.name.toLowerCase();
    const isExcel = name.endsWith(".xlsx") || name.endsWith(".xls");
    const isText = name.endsWith(".csv") || name.endsWith(".txt");
    if (!isExcel && !isText) {
      setFileError(t.errFileType);
      return;
    }
    try {
      if (isExcel) {
        const XLSX = await import("xlsx");
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        const sheetName = wb.SheetNames[0];
        if (!sheetName) throw new Error("no sheet");
        const rows = XLSX.utils.sheet_to_json<string[]>(wb.Sheets[sheetName], {
          header: 1,
          defval: "",
          raw: false,
        });
        // 去掉完全空白的尾部行
        const cleaned = rows
          .map((r) => r.map((c) => (c === null || c === undefined ? "" : String(c))))
          .filter((r) => r.some((c) => c.trim() !== ""));
        if (cleaned.length === 0) throw new Error("empty sheet");
        setExcelRows(cleaned);
        // 预览区展示 CSV 化文本（前 200 行），完整数据以 excelRows 为准
        setText(
          cleaned
            .slice(0, 200)
            .map((r) => r.map(escapeCSVField).join(","))
            .join("\n")
        );
      } else {
        const content = await readFileAsText(file);
        setExcelRows(null);
        setText(content);
      }
      setFileName(file.name);
      setResult(null);
      setError("");
    } catch {
      setFileError(isExcel ? t.errExcelParse : t.errFileRead);
    }
  };

  // 执行转换
  const handleConvert = () => {
    setError("");
    setResult(null);

    // Excel 上传优先用解析好的二维数组，其余按 CSV 文本解析
    let rows: string[][];
    if (excelRows) {
      rows = excelRows;
    } else {
      const trimmed = text.trim();
      if (!trimmed) {
        setError(t.errNoData);
        return;
      }
      rows = parseCSV(trimmed);
    }
    if (rows.length < 2) {
      setError(t.errNoRows);
      return;
    }

    const headers = rows[0].map((h) => h.trim());
    const lngColName = lngCol.trim();
    const latColName = latCol.trim();
    const lngIdx = headers.indexOf(lngColName);
    const latIdx = headers.indexOf(latColName);

    if (lngIdx === -1) {
      setError(t.errNoLngCol(lngColName, headers.join(", ")));
      return;
    }
    if (latIdx === -1) {
      setError(t.errNoLatCol(latColName, headers.join(", ")));
      return;
    }

    const targetLower = to.toLowerCase();
    const lngOutCol = `${lngColName}_${targetLower}`;
    const latOutCol = `${latColName}_${targetLower}`;
    const outHeaders = [...headers, lngOutCol, latOutCol];

    const resultRows: RowResult[] = [];
    let success = 0;
    let failed = 0;

    for (let i = 1; i < rows.length; i++) {
      const cells = rows[i];
      // 跳过空行
      if (cells.length === 1 && cells[0].trim() === "") continue;

      const lngStr = (cells[lngIdx] ?? "").trim();
      const latStr = (cells[latIdx] ?? "").trim();
      const lng = parseFloat(lngStr);
      const lat = parseFloat(latStr);

      let convertedLng: number | null = null;
      let convertedLat: number | null = null;
      let ok = false;
      let err = "";

      if (lngStr === "" || latStr === "") {
        err = t.errEmptyCoord;
      } else if (Number.isNaN(lng) || Number.isNaN(lat)) {
        err = t.errNotNumber;
      } else if (lng < -180 || lng > 180) {
        err = t.errLngRange;
      } else if (lat < -90 || lat > 90) {
        err = t.errLatRange;
      } else {
        const all = convertAll({ lng, lat }, from);
        const target = all[to];
        convertedLng = target.lng;
        convertedLat = target.lat;
        ok = true;
      }

      if (ok) success++;
      else failed++;

      resultRows.push({ original: cells, convertedLng, convertedLat, ok, error: err });
    }

    // 构建完整输出 CSV
    const csvLines: string[] = [outHeaders.map(escapeCSVField).join(",")];
    for (const r of resultRows) {
      const outCells = [...r.original];
      // 补齐不足的列，避免错位
      while (outCells.length < headers.length) outCells.push("");
      outCells.push(r.convertedLng !== null ? r.convertedLng.toFixed(6) : "");
      outCells.push(r.convertedLat !== null ? r.convertedLat.toFixed(6) : "");
      csvLines.push(outCells.map(escapeCSVField).join(","));
    }

    setResult({
      headers,
      outHeaders,
      rows: resultRows,
      total: resultRows.length,
      success,
      failed,
      csv: csvLines.join("\n"),
    });
  };

  // 下载完整结果
  const handleDownload = () => {
    if (!result) return;
    downloadText(result.csv, "converted.csv", "text/csv;charset=utf-8");
  };

  // 下载为 Excel（.xlsx）
  const handleDownloadXlsx = async () => {
    if (!result) return;
    const XLSX = await import("xlsx");
    const aoa: string[][] = [result.outHeaders];
    for (const r of result.rows) {
      const outCells = [...r.original];
      while (outCells.length < result.headers.length) outCells.push("");
      outCells.push(r.convertedLng !== null ? r.convertedLng.toFixed(6) : "");
      outCells.push(r.convertedLat !== null ? r.convertedLat.toFixed(6) : "");
      aoa.push(outCells);
    }
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "converted");
    XLSX.writeFile(wb, "converted.xlsx");
  };

  // 预览表格仅显示前 100 行
  const previewRows = result ? result.rows.slice(0, 100) : [];
  // 转换列在表头中的索引（用于高亮）
  const convertedColStart = result ? result.headers.length : -1;

  return (
    <div className="space-y-5">
      {/* Tab 切换：粘贴 CSV / 上传文件 */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
        {(["paste", "upload"] as Tab[]).map((tabKey) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => setTab(tabKey)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
              tab === tabKey
                ? "bg-white text-brand-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tabKey === "paste" ? t.pasteCsv : t.uploadFile}
          </button>
        ))}
      </div>

      {/* 粘贴模式 */}
      {tab === "paste" && (
        <div className="space-y-2">
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setText(SAMPLE_CSV[lang])}
              className="text-xs font-medium text-brand-600 transition hover:text-brand-700"
            >
              {t.loadSample}
            </button>
            <button
              type="button"
              onClick={() => {
                setText("");
                setExcelRows(null);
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
            onChange={(e) => {
              setText(e.target.value);
              setExcelRows(null);
            }}
            placeholder={t.pastePlaceholder}
            spellCheck={false}
            className="input-field font-mono text-xs h-48"
          />
        </div>
      )}

      {/* 上传模式 */}
      {tab === "upload" && (
        <div className="space-y-3">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center transition hover:border-brand-400 hover:bg-brand-50">
            <svg className="h-8 w-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 7.5m0 0L7.5 12M12 7.5V21" />
            </svg>
            <p className="mt-3 text-sm font-medium text-slate-700">{t.uploadHint}</p>
            <p className="mt-1 text-xs text-slate-400">{t.uploadNote}</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.txt,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = "";
              }}
            />
          </label>
          {fileError && <p className="text-sm text-red-600">{fileError}</p>}
          {fileName && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">
                {t.loadedFile}<span className="font-medium text-slate-700">{fileName}</span>
              </p>
              <textarea
                value={text}
                readOnly
                spellCheck={false}
                className="input-field font-mono text-xs h-48"
              />
            </div>
          )}
        </div>
      )}

      {/* 配置区 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">{t.fromSystem}</span>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value as CoordSystem)}
            className="input-field"
          >
            {systems.map((s) => (
              <option key={s.key} value={s.key}>
                {t.systemOption(s.label, s.desc[lang])}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">{t.toSystem}</span>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value as CoordSystem)}
            className="input-field"
          >
            {systems.map((s) => (
              <option key={s.key} value={s.key}>
                {t.systemOption(s.label, s.desc[lang])}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">{t.lngCol}</span>
          <input
            type="text"
            value={lngCol}
            onChange={(e) => setLngCol(e.target.value)}
            placeholder="lng"
            className="input-field"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">{t.latCol}</span>
          <input
            type="text"
            value={latCol}
            onChange={(e) => setLatCol(e.target.value)}
            placeholder="lat"
            className="input-field"
          />
        </label>
      </div>

      {/* 转换按钮 + 错误提示 */}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleConvert} className="btn-primary">
          {t.convert}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      {/* 转换结果 */}
      {result && (
        <div className="space-y-4 border-t border-slate-200 pt-5">
          {/* 统计 + 下载 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {t.total(result.total)}
              </span>
              <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                {t.success(result.success)}
              </span>
              <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600">
                {t.failed(result.failed)}
              </span>
              <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {from} → {to}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                {t.downloadCsv}
              </button>
              <button
                type="button"
                onClick={handleDownloadXlsx}
                className="inline-flex items-center justify-center rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
              >
                {t.downloadXlsx}
              </button>
            </div>
          </div>

          {/* 结果表格（前 100 行预览） */}
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">
              {t.previewTitle(previewRows.length, result.total > 100)}
            </p>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-slate-500">#</th>
                    {result.outHeaders.map((h, idx) => (
                      <th
                        key={idx}
                        className={`px-3 py-2 text-left font-medium whitespace-nowrap ${
                          idx >= convertedColStart ? "text-brand-700" : "text-slate-500"
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {previewRows.map((r, i) => (
                    <tr
                      key={i}
                      className={r.ok ? "hover:bg-slate-50" : "bg-red-50"}
                    >
                      <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                      {result.outHeaders.map((_, idx) => {
                        // 原始列（不足表头数量的列补空，避免错位）
                        if (idx < convertedColStart) {
                          return (
                            <td
                              key={idx}
                              className="px-3 py-2 text-slate-700 whitespace-nowrap"
                            >
                              {r.original[idx] ?? ""}
                            </td>
                          );
                        }
                        // 转换列
                        const colOffset = idx - convertedColStart;
                        if (!r.ok) {
                          return (
                            <td
                              key={idx}
                              className="px-3 py-2 text-xs text-red-600 whitespace-nowrap"
                            >
                              {colOffset === 0 ? r.error : "—"}
                            </td>
                          );
                        }
                        return (
                          <td
                            key={idx}
                            className="px-3 py-2 font-mono text-slate-700 whitespace-nowrap"
                          >
                            {colOffset === 0
                              ? r.convertedLng!.toFixed(6)
                              : r.convertedLat!.toFixed(6)}
                          </td>
                        );
                      })}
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
