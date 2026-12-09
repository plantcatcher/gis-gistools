import type { Metadata } from "next";

export type Lang = "zh" | "en";

export const SITE_URL = "https://gistools.planetgis.cn";

/** 生成某语言下某路径的绝对地址；path 一律以 / 开头，不含语言前缀 */
export function urlFor(lang: Lang, path = "/"): string {
  const prefix = lang === "en" ? "/en" : "";
  return new URL(`${prefix}${path}`, SITE_URL).toString();
}

/** 语言前缀（中文为空串，英文为 /en） */
export function pathPrefix(lang: Lang): string {
  return lang === "en" ? "/en" : "";
}

/**
 * hreflang 备用链接：x-default 指向中文站，英文页与中文页互相声明。
 * 传入不含语言前缀的路径。
 */
export function alternatesFor(lang: Lang, path = "/"): Metadata["alternates"] {
  return {
    canonical: urlFor(lang, path),
    languages: {
      "zh-CN": urlFor("zh", path),
      en: urlFor("en", path),
      "x-default": urlFor("zh", path),
    },
  };
}

/** 站点级文案：导航、页脚、通用按钮 */
export const chrome = {
  zh: {
    siteName: "GIS工具箱",
    siteTitle: "GIS工具箱 · 免费在线地理空间工具",
    siteDescription:
      "免费在线 GIS 工具箱：经纬度/坐标系转换（WGS84 / GCJ02 / BD09）、度分秒转换、距离与面积计算、GeoJSON 在线查看、Shapefile 查看、KML / GPX 转 GeoJSON。全部在浏览器端运行，数据不上传。",
    nav: {
      coord: "坐标转换",
      calc: "几何计算",
      viewer: "在线查看",
      convert: "格式转换",
      download: "资料下载",
      blog: "博客",
      changelog: "日志",
      boundaries: "区划边界",
      changelogLong: "更新日志",
      home: "首页",
    },
    footer: {
      copyright: (year: number, name: string) => `© ${year} ${name} · 版权归`,
      owner: "星球小捕手",
      rights: "所有 · 全部计算在浏览器端完成，数据不上传",
    },
    switchLabel: "English",
    switchHref: (path: string) => (path === "/" ? "/en/" : `/en${path}`),
    adLabel: "广告",
    breadcrumbAria: "面包屑",
    notFound: "页面未找到",
  },
  en: {
    siteName: "GIS Toolbox",
    siteTitle: "GIS Toolbox · Free Online Geospatial Tools",
    siteDescription:
      "Free online GIS toolbox: WGS84 / GCJ02 / BD09 coordinate conversion, DMS conversion, distance and area calculators, GeoJSON viewer, Shapefile viewer, KML / GPX to GeoJSON. Everything runs in your browser — your data never leaves your device.",
    nav: {
      coord: "Coordinates",
      calc: "Geometry",
      viewer: "Viewers",
      convert: "Converters",
      download: "Downloads",
      blog: "Blog",
      changelog: "Changelog",
      boundaries: "Boundaries",
      changelogLong: "Changelog",
      home: "Home",
    },
    footer: {
      copyright: (year: number, name: string) => `© ${year} ${name} · made by`,
      owner: "PlanetGIS",
      rights: " · all calculations run in your browser, data is never uploaded",
    },
    switchLabel: "中文",
    switchHref: (path: string) => (path === "/en/" ? "/" : path.replace(/^\/en/, "") || "/"),
    adLabel: "Advertisement",
    breadcrumbAria: "Breadcrumb",
    notFound: "Page not found",
  },
} satisfies Record<Lang, unknown>;

export type Chrome = (typeof chrome)["zh"];

/** 站点外壳：Header / Footer / 广告标签等需要的语言上下文 */
export type ShellContext = { lang: Lang; chrome: Chrome };

/** 工具页通用 UI 文案（ToolPageLayout） */
export const layoutCopy = {
  zh: {
    home: "首页",
    guide: "使用说明",
    tutorials: "相关教程",
    faq: "常见问题",
    related: "相关工具",
    viewAllPrefix: "查看全部",
    viewAllSuffix: "工具",
  },
  en: {
    home: "Home",
    guide: "How to use",
    tutorials: "Related guides",
    faq: "FAQ",
    related: "Related tools",
    viewAllPrefix: "Browse all",
    viewAllSuffix: "tools",
  },
} satisfies Record<Lang, Record<string, string>>;

/** 站点默认 OG 图（public/og.png） */
export const OG_IMAGE = { url: "/og.png", width: 1200, height: 630 };

/**
 * openGraph 公共字段：Next 对页面级 openGraph 是浅合并，
 * 页面一旦自己声明 openGraph 就会丢掉 siteName/locale/url/images，
 * 所以每个页面都需要从这里展开公共字段再覆盖标题/描述。
 * path 一律不含语言前缀（与 canonical 一致）。
 */
export function ogBase(lang: Lang, path: string) {
  return {
    type: "website" as const,
    siteName: chrome[lang].siteName,
    locale: lang === "en" ? "en_US" : "zh_CN",
    url: urlFor(lang, path),
    images: [OG_IMAGE],
  };
}

/** 把「页面元数据」里常用的 canonical/openGraph 组装好 */
export function pageMetadata(opts: {
  lang: Lang;
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const { lang, path, title, description, keywords, type = "website", publishedTime } = opts;
  const siteName = chrome[lang].siteName;
  return {
    title,
    description,
    ...(keywords && keywords.length ? { keywords } : {}),
    alternates: alternatesFor(lang, path),
    openGraph: {
      ...ogBase(lang, path),
      type,
      title: `${title} | ${siteName}`,
      description,
      ...(publishedTime ? { publishedTime } : {}),
    },
  };
}

