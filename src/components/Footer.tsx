import Link from "next/link";
import { chrome, pathPrefix, type Lang } from "@/lib/i18n";
import { siteConfig } from "@/lib/site";

export function Footer({ lang }: { lang: Lang }) {
  const c = chrome[lang];
  const p = pathPrefix(lang);

  return (
    <footer className="relative mt-16 border-t border-slate-200 bg-slate-50">
      <div className="container-page flex flex-col gap-6 py-8 text-sm text-slate-600">
        {/* 上部：导航 + 外链 */}
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href={`${p}/`} className="transition hover:text-brand-600">{c.nav.home}</Link>
            <Link href={`${p}/category/coord/`} className="transition hover:text-brand-600">{c.nav.coord}</Link>
            <Link href={`${p}/category/calc/`} className="transition hover:text-brand-600">{c.nav.calc}</Link>
            <Link href={`${p}/category/viewer/`} className="transition hover:text-brand-600">{c.nav.viewer}</Link>
            <Link href={`${p}/category/convert/`} className="transition hover:text-brand-600">{c.nav.convert}</Link>
            <Link href={`${p}/category/download/`} className="transition hover:text-brand-600">{c.nav.download}</Link>
            <Link href={`${p}/boundaries/`} className="transition hover:text-brand-600">{c.nav.boundaries}</Link>
            <Link href={`${p}/osm-data/`} className="transition hover:text-brand-600">{lang === "en" ? "OSM Data" : "OSM 数据"}</Link>
            <Link href={`${p}/blog/`} className="transition hover:text-brand-600">{c.nav.blog}</Link>
            <Link href={`${p}/changelog/`} className="transition hover:text-brand-600">{c.nav.changelogLong}</Link>
          </nav>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a
              href={siteConfig.links.geojsonToShp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-brand-600"
            >
              {lang === "en" ? siteConfig.links.geojsonToShp.nameEn : siteConfig.links.geojsonToShp.name}
            </a>
            <a
              href={siteConfig.links.planetgis.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-brand-600"
            >
              {lang === "en" ? siteConfig.links.planetgis.nameEn : siteConfig.links.planetgis.name}
            </a>
          </nav>
        </div>

        {/* 下部：版权 */}
        <div className="border-t border-slate-200 pt-4 text-center">
          <p className="text-slate-500">
            {c.footer.copyright(new Date().getFullYear(), c.siteName)}{" "}
            <a
              href={siteConfig.links.planetgis.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-600 transition hover:text-brand-600"
            >
              {c.footer.owner}
            </a>
            {c.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
