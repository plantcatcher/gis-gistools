// 把 maplibre-gl 的 worker 脚本与其共享模块从 node_modules 拷到 public/。
// 运行时由 src/lib/maplibre.ts 的 setWorkerUrl 指向 /maplibre-gl-worker.js。
// worker 内部以 `./maplibre-gl-shared.mjs` 导入共享模块，拷贝为 .js 后需同步改写。
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve("maplibre-gl/package.json")) + "/dist";
const outDir = fileURLToPath(new URL("../public/", import.meta.url));

copyFileSync(join(dist, "maplibre-gl-shared.mjs"), join(outDir, "maplibre-gl-shared.js"));
const worker = readFileSync(join(dist, "maplibre-gl-worker.mjs"), "utf8").replaceAll(
  "./maplibre-gl-shared.mjs",
  "./maplibre-gl-shared.js"
);
writeFileSync(join(outDir, "maplibre-gl-worker.js"), worker);
console.log("copied maplibre-gl-worker.js + maplibre-gl-shared.js to public/");
