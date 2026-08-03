/** @type {import('next').NextConfig} */
const nextConfig = {
  // 静态导出：生成纯静态站点，可托管到任意 CDN（Vercel / Cloudflare Pages）
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
