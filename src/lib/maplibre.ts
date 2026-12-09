// maplibre-gl 统一加载入口。
//
// 背景：maplibre-gl v5+ 需要 worker 脚本处理矢量瓦片（geojson 索引、符号碰撞等）。
// 库内部通过 import.meta.url 推导 worker 地址，但经 webpack 打包后该值被替换为
// 构建机器上的 file:// 绝对路径，运行时不可用，导致所有矢量图层静默不渲染。
// 因此我们把 maplibre-gl-worker.mjs（及其依赖的 maplibre-gl-shared.mjs）拷贝到
// public/ 目录（由 scripts/copy-maplibre-worker.mjs 在 dev/build 前自动执行，
// 其中 worker 内的 `./maplibre-gl-shared.mjs` 导入会被改写为 .js），
// 并在这里显式调用 setWorkerUrl 指向它。
// 所有组件必须通过本模块加载 maplibre，而不是直接 import("maplibre-gl")。

let configured = false;

export async function loadMaplibre() {
  const maplibregl = await import("maplibre-gl");
  if (!configured) {
    configured = true;
    maplibregl.setWorkerUrl(`${window.location.origin}/maplibre-gl-worker.js`);
  }
  return maplibregl;
}
