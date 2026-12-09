import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { GeoJsonToShp } from "@/components/tools/GeoJsonToShp";

const title = "GeoJSON 转 Shapefile";
const description =
  "免费在线 GeoJSON 转 Shapefile（SHP）工具，粘贴或上传 GeoJSON 即可生成 .shp/.shx/.dbf/.prj 打包下载。属性 UTF-8 编码中文不乱码，浏览器端转换，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "GeoJSON转Shapefile",
    "GeoJSON转SHP",
    "geojson to shp",
    "geojson to shapefile",
    "SHP转换",
    "GeoJSON在线转换",
  ],
  alternates: alternatesFor("zh", "/tools/geojson-to-shp/"),
  openGraph: { ...ogBase("zh", "/tools/geojson-to-shp/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "生成的 Shapefile 包含哪些文件？",
    a: "zip 包中按点、线、面分别生成 point / line / polygon 三组图层，每组包含 .shp（几何）、.shx（索引）、.dbf（属性）、.prj（坐标系声明，WGS84）和 .cpg（UTF-8 编码声明）五个文件。可直接拖入 QGIS、ArcGIS 使用。",
  },
  {
    q: "中文属性会乱码吗？",
    a: "不会。属性表（.dbf）统一以 UTF-8 编码写入，并附带 .cpg 编码声明文件，QGIS 3.x 与 ArcGIS Pro 均能正确识别中文属性值。注意 DBF 字段名本身限 10 个 ASCII 字符，中文属性名会被改写为 f0、f1 等，建议转换前将属性名改为英文。",
  },
  {
    q: "Multi 几何类型如何处理？",
    a: "MultiPoint 拆分为多条点记录（属性复制）；MultiLineString、MultiPolygon 保留为 Shapefile 原生支持的多部件（multi-part）结构。点、线、面混合的 GeoJSON 会拆分为三个独立图层，这是 Shapefile 格式的要求——一个 shp 文件只能有一种几何类型。",
  },
  {
    q: "数据会上传吗？",
    a: "不会。SHP/SHX/DBF 二进制文件完全在你的浏览器端生成，GeoJSON 数据不会离开本机，可放心处理敏感地理数据。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="geojson-to-shp"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>
            在「粘贴 GeoJSON」标签页直接粘贴 GeoJSON 文本，或在「上传文件」标签页选择
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.geojson</code> /
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.json</code>
            文件，点击「转换为 Shapefile」。工具会在地图上预览数据，并生成打包好的
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">shapefile.zip</code>
            供一键下载。
          </p>
          <p>
            点、线、面要素按 Shapefile 格式要求拆分为三个图层；坐标系按 WGS84 写入
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.prj</code>
            ；属性以 UTF-8 编码并附
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.cpg</code>
            声明，中文不会乱码。所有处理均在浏览器端完成，数据不上传。
          </p>
        </>
      }
    >
      <GeoJsonToShp />
    </ToolPageLayout>
  );
}
