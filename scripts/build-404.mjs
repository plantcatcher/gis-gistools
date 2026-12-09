// 把 out/404-static/index.html 脱壳为纯静态 out/404.html。
// 背景：Next 14 多 root layout 下不会用 not-found.tsx 生成全局 404，
// 静态导出得到的 out/404.html 是默认无样式页；且被命中的是任意不存在路径，
// 页面里若带 hydration 脚本，Next router 会把 URL 重写成 /404-static/，
// 所以必须删掉全部 <script> 与 as="script" 的 preload。
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const outDir = fileURLToPath(new URL("../out/", import.meta.url));
const src = `${outDir}404-static/index.html`;
if (!existsSync(src)) {
  console.error(`build-404: ${src} 不存在，无法生成 404.html`);
  process.exit(1);
}

let html = readFileSync(src, "utf8");
// 去掉所有 <script>（成对与自闭合）以及 as="script" 的 preload link
html = html
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
  .replace(/<script\b[^>]*\/>/g, "")
  .replace(/<link\b[^>]*rel="preload"[^>]*as="script"[^>]*\/?>(?:<\/link>)?/g, "");
// 语言切换会保留当前页路径，指回英文首页
html = html.replaceAll('href="/en/404-static/"', 'href="/en/"');
if (!/name="robots"[^>]*noindex/.test(html)) {
  console.error("build-404: 未找到 noindex robots meta，检查 404-static 页 metadata");
  process.exit(1);
}
if (/<script/i.test(html)) {
  console.error("build-404: 输出仍包含 <script>");
  process.exit(1);
}

writeFileSync(`${outDir}404.html`, html);
rmSync(`${outDir}404-static`, { recursive: true, force: true });
rmSync(`${outDir}404-static.txt`, { force: true });
// out/404/ 是 Next 默认 /_not-found 路由的静态产物（无样式），删掉统一走 404.html
rmSync(`${outDir}404`, { recursive: true, force: true });
console.log("built out/404.html from 404-static page");
