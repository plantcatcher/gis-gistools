import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { ShapefileViewer } from "@/components/tools/ShapefileViewer";

const title = "Shapefile 在线查看";
const description =
  "免费在线 Shapefile 查看器，上传 .shp 或 .zip 文件即可在地图上可视化，支持属性表查看与导出为 GeoJSON。浏览器端解析，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Shapefile查看",
    "shp在线查看",
    "shapefile viewer",
    "shp转geojson",
    "shapefile转geojson",
    "shp解析",
  ],
  alternates: alternatesFor("zh", "/tools/shapefile-viewer/"),
  openGraph: { ...ogBase("zh", "/tools/shapefile-viewer/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "Shapefile 需要哪些文件？",
    a: "一个完整的 Shapefile 至少需要 .shp（几何数据）和 .dbf（属性数据），建议同时包含 .shx（空间索引）与 .prj（投影信息）。为方便上传，建议将所有相关文件打包成 .zip 后上传，本工具会自动识别并解析。",
  },
  {
    q: "支持多大的文件？",
    a: "由于全部在浏览器端解析，建议单文件不超过 50MB。文件过大时解析与渲染可能较慢甚至卡顿，建议先进行裁剪或简化后再上传。",
  },
  {
    q: "可以导出为什么格式？",
    a: "目前支持将解析结果一键导出为标准 GeoJSON（.geojson）格式，可直接用于各类地图库（Mapbox、Leaflet、MapLibre）与 GIS 软件。",
  },
  {
    q: "数据会被上传到服务器吗？",
    a: "不会。Shapefile 的解析、可视化与导出全部在你的浏览器端完成，文件内容不会离开本机，可放心使用。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="shapefile-viewer"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>
            将
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.shp</code>
            单文件，或包含
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">shp + dbf + shx</code>
            的
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.zip</code>
            压缩包拖入上传区，或点击「选择文件」上传。浏览器端使用 shpjs 解析，自动在地图展示几何与属性表。
          </p>
          <p>
            解析成功后可一键「导出为 GeoJSON」便于后续使用。注意：单独的 .shp 可解析几何，但属性需要 .dbf，因此建议打包 zip 上传以获得完整属性。
          </p>
        </>
      }
    >
      <ShapefileViewer />
    </ToolPageLayout>
  );
}
