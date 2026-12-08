// 行政区划边界数据爬取脚本 v2（一次性数据准备，非运行时依赖）
// 数据源：阿里 DataV.GeoAtlas（高德行政区划，GCJ02 坐标系）
//
// 策略：只请求 {adcode}_full.json —— 该接口返回全部子级要素且带完整边界，
// 因此每个区划的边界可从其父级响应中提取，请求总量约 350 个（而非 3200+）。
// 单文件接口 /bound/{adcode}.json 存在限流（403），不使用。
//
// 输出：
//   public/boundaries/{adcode}.json  简化边界 GeoJSON（单要素，GCJ02）
//   src/lib/boundaries-data.ts       区划树索引
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "boundaries");
const INDEX_FILE = path.join(ROOT, "src", "lib", "boundaries-data.ts");
const CACHE_DIR = path.join(ROOT, "scripts", ".cache-full");

const API = (adcode) => `https://geo.datav.aliyun.com/areas_v3/bound/${adcode}_full.json`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(CACHE_DIR, { recursive: true });

async function pool(items, concurrency, fn) {
  const results = [];
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}

async function fetchJson(url, retries = 4) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" },
      });
      if (res.status === 403) throw new Error("403-rate-limited");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      if (attempt === retries - 1) throw e;
      // 限流时退避更久
      await new Promise((r) => setTimeout(r, e.message.includes("403") ? 3000 * (attempt + 1) : 500 * (attempt + 1)));
    }
  }
}

// 带磁盘缓存的 _full 抓取
async function fetchFull(adcode) {
  const cacheFile = path.join(CACHE_DIR, `${adcode}.json`);
  if (fs.existsSync(cacheFile)) {
    return JSON.parse(fs.readFileSync(cacheFile, "utf8"));
  }
  const fc = await fetchJson(API(adcode));
  fs.writeFileSync(cacheFile, JSON.stringify(fc));
  return fc;
}

// ── 简化（Douglas-Peucker）──
function simplifyRing(ring, tolerance) {
  if (ring.length <= 4) return ring;
  const sqTol = tolerance * tolerance;
  const keep = new Uint8Array(ring.length);
  keep[0] = keep[ring.length - 1] = 1;
  const stack = [[0, ring.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let maxSqDist = 0, index = -1;
    const [x1, y1] = ring[first];
    const [x2, y2] = ring[last];
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    for (let i = first + 1; i < last; i++) {
      const [x, y] = ring[i];
      let sqDist;
      if (lenSq === 0) sqDist = (x - x1) ** 2 + (y - y1) ** 2;
      else {
        let t = ((x - x1) * dx + (y - y1) * dy) / lenSq;
        t = Math.max(0, Math.min(1, t));
        sqDist = (x - (x1 + t * dx)) ** 2 + (y - (y1 + t * dy)) ** 2;
      }
      if (sqDist > maxSqDist) { maxSqDist = sqDist; index = i; }
    }
    if (index >= 0 && maxSqDist > sqTol) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }
  const out = ring.filter((_, i) => keep[i]);
  return out.length >= 4 ? out : ring;
}

function simplifyGeometry(geom, tolerance) {
  if (!geom) return geom;
  const simp = (coords, depth) =>
    depth === 0 ? simplifyRing(coords, tolerance) : coords.map((c) => simp(c, depth - 1));
  if (geom.type === "Polygon") return { ...geom, coordinates: simp(geom.coordinates, 1) };
  if (geom.type === "MultiPolygon") return { ...geom, coordinates: simp(geom.coordinates, 2) };
  return geom;
}

function stripFeature(f, tolerance) {
  return {
    type: "Feature",
    properties: {
      adcode: f.properties.adcode,
      name: f.properties.name,
      level: f.properties.level,
    },
    geometry: simplifyGeometry(f.geometry, tolerance),
  };
}

// ── 主流程 ──
// 阶段1：BFS 爬取所有 _full 响应（全国 → 省 → 市），区县级无子级不用请求。
// 注意：部分地级市（childrenNum>0）下辖县区，仍需请求。
console.log("== 阶段1：BFS 获取 _full 数据 ==");
const tree = new Map(); // adcode -> 元数据
const features = new Map(); // adcode -> 原始 feature（带边界）
const queue = [100000];
const errors = [];
let fetched = 0;

while (queue.length) {
  const batch = queue.splice(0, queue.length);
  const results = await pool(batch, 3, async (adcode) => {
    try {
      return { adcode, fc: await fetchFull(adcode) };
    } catch (e) {
      return { adcode, error: e.message };
    }
  });
  for (const r of results) {
    fetched++;
    if (r.error) {
      errors.push({ adcode: r.adcode, error: r.error });
      continue;
    }
    for (const f of r.fc.features) {
      const p = f.properties;
      if (!p.adcode || !p.name) continue;
      if (!features.has(p.adcode)) {
        features.set(p.adcode, f);
        tree.set(p.adcode, {
          adcode: p.adcode,
          name: p.name,
          level: p.level,
          center: p.center,
          centroid: p.centroid,
          acroutes: p.acroutes,
          childrenNum: p.childrenNum ?? 0,
        });
        // 有子级且不是叶子：继续请求其 _full
        if ((p.childrenNum ?? 0) > 0 && p.adcode !== 100000) {
          queue.push(p.adcode);
        }
      }
    }
  }
  process.stdout.write(`\r已请求 ${fetched} 个 _full，发现 ${tree.size} 个区划`);
}
console.log(`\n区划树完成：${tree.size} 个节点，请求 ${fetched} 次`);
if (errors.length) {
  console.log(`⚠ ${errors.length} 个 _full 请求失败（其子级边界将缺失）：`);
  for (const e of errors.slice(0, 10)) console.log(`  ${e.adcode}: ${e.error}`);
}

// 阶段2：简化并写出每个区划的边界文件
console.log("== 阶段2：简化并写出边界 ==");
let totalBytes = 0;
let written = 0;
for (const [adcode, f] of features) {
  const out = stripFeature(f, adcode === 100000 ? 0.005 : 0.002);
  const json = JSON.stringify(out);
  fs.writeFileSync(path.join(OUT_DIR, `${adcode}.json`), json);
  totalBytes += json.length;
  written++;
}
console.log(`写出 ${written} 个边界文件，约 ${(totalBytes / 1024 / 1024).toFixed(1)} MB`);

// 阶段3：生成索引（只包含成功获取边界的节点）
console.log("== 阶段3：生成索引 ==");
const nodes = [...tree.values()].filter((t) => features.has(t.adcode));
const compact = nodes
  .sort((a, b) => a.adcode - b.adcode)
  .map((t) => ({
    a: t.adcode,
    n: t.name,
    l: t.level,
    c: t.center,
    r: t.acroutes,
    cn: t.childrenNum ?? 0,
  }));

const ts = `// 由 scripts/fetch-boundaries.mjs 自动生成，请勿手改
// 行政区划索引：a=adcode n=名称 l=层级 c=中心点 r=面包屑 cn=子级数
export type BoundaryNode = {
  a: number;
  n: string;
  l: "country" | "province" | "city" | "district";
  c?: [number, number];
  r?: number[];
  cn: number;
};

export const boundaryNodes: BoundaryNode[] = ${JSON.stringify(compact)};

const byAdcode = new Map(boundaryNodes.map((n) => [n.a, n]));

export function getBoundaryNode(adcode: number): BoundaryNode | undefined {
  return byAdcode.get(adcode);
}

/** 面包屑链（含自身），如 [全国, 省, 市, 区] */
export function breadcrumbNodes(adcode: number): BoundaryNode[] {
  const node = byAdcode.get(adcode);
  if (!node) return [];
  const chain = (node.r ?? [100000, adcode])
    .map((a) => byAdcode.get(a))
    .filter((n): n is BoundaryNode => !!n);
  if (!chain.some((n) => n.a === adcode)) chain.push(node);
  return chain;
}

/** 直接子级列表 */
export function childNodes(adcode: number): BoundaryNode[] {
  return boundaryNodes.filter((n) => n.r && n.r[n.r.length - 1] === adcode && n.a !== adcode);
}
`;
fs.writeFileSync(INDEX_FILE, ts);
console.log(`索引完成：${nodes.length} 个节点`);
console.log("完成");
