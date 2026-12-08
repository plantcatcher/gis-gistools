import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function Footer() {
  return (
    <footer className="relative mt-16 border-t border-slate-200 bg-slate-50">
      <div className="container-page flex flex-col gap-6 py-8 text-sm text-slate-600">
        {/* 上部：导航 + 外链 */}
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/" className="transition hover:text-brand-600">首页</Link>
            <Link href="/category/coord/" className="transition hover:text-brand-600">坐标转换</Link>
            <Link href="/category/calc/" className="transition hover:text-brand-600">几何计算</Link>
            <Link href="/category/viewer/" className="transition hover:text-brand-600">在线查看</Link>
            <Link href="/category/convert/" className="transition hover:text-brand-600">格式转换</Link>
            <Link href="/blog/" className="transition hover:text-brand-600">博客</Link>
            <Link href="/changelog/" className="transition hover:text-brand-600">更新日志</Link>
          </nav>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a
              href={siteConfig.links.geojsonToShp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-brand-600"
            >
              {siteConfig.links.geojsonToShp.name}
            </a>
            <a
              href={siteConfig.links.planetgis.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-brand-600"
            >
              {siteConfig.links.planetgis.name}
            </a>
          </nav>
        </div>

        {/* 下部：版权 */}
        <div className="border-t border-slate-200 pt-4 text-center">
          <p className="text-slate-500">
            © {new Date().getFullYear()} {siteConfig.name} · 版权归{" "}
            <a
              href={siteConfig.links.planetgis.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-600 transition hover:text-brand-600"
            >
              {siteConfig.copyright}
            </a>
            {" "}所有 · 全部计算在浏览器端完成，数据不上传
          </p>
        </div>
      </div>
    </footer>
  );
}
