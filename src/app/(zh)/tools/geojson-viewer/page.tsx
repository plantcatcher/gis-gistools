import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { GeoJsonViewer } from "@/components/tools/GeoJsonViewer";

const title = "GeoJSON 在线查看器";
const description =
  "免费在线 GeoJSON 查看器，粘贴或上传 GeoJSON 文件即可在地图上可视化，支持属性表查看与下载。全部在浏览器端处理，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "GeoJSON查看器",
    "GeoJSON viewer",
    "在线查看GeoJSON",
    "GeoJSON可视化",
    "GeoJSON地图",
    "GeoJSON解析",
  ],
  alternates: alternatesFor("zh", "/tools/geojson-viewer/"),
  openGraph: { ...ogBase("zh", "/tools/geojson-viewer/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "什么是 GeoJSON？",
    a: "GeoJSON 是一种基于 JSON 的地理空间数据交换格式，用于表示点、线、面等几何要素及其属性。它结构清晰、易于读写，被各类地图与 GIS 软件广泛支持。",
  },
  {
    q: "支持哪些几何类型？",
    a: "支持全部 GeoJSON 标准几何类型：Point（点）、MultiPoint、LineString（线）、MultiLineString、Polygon（面）、MultiPolygon 以及 GeometryCollection，并可在地图上可视化展示。",
  },
  {
    q: "数据会被上传到服务器吗？",
    a: "不会。所有解析、可视化与下载均在你的浏览器端完成，文件内容不会离开本机，可放心使用。",
  },
  {
    q: "可以编辑 GeoJSON 吗？",
    a: "本工具主要用于查看与校验。你可以在文本框中直接修改并实时预览，也支持一键格式化与下载；如需复杂的编辑操作，建议下载后在专业 GIS 软件中处理。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="geojson-viewer"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>
            切换到「粘贴文本」可直接输入或粘贴 GeoJSON；切换到「上传文件」可选择本地
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.geojson</code> /
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.json</code>
            文件。粘贴模式下输入内容会实时解析校验。
          </p>
          <p>
            解析成功后会自动在地图上可视化，并显示要素数量、几何类型分布以及属性表（每个要素一行）。
            支持「格式化」美化 JSON 缩进，以及「下载 GeoJSON」导出结果。
          </p>
        </>
      }
    >
      <GeoJsonViewer />
    </ToolPageLayout>
  );
}
