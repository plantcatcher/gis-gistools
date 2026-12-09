import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { GeoJsonExport } from "@/components/tools/GeoJsonExport";

const title = "GeoJSON 转 KML / GPX / CSV";
const description =
  "免费在线将 GeoJSON 转换为 KML（Google Earth）、GPX（轨迹）或 CSV（表格），浏览器端处理，数据不上传，结果可一键下载。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["GeoJSON转KML", "GeoJSON转GPX", "GeoJSON转CSV", "KML导出", "GPX导出", "地理格式转换", "GeoJSON工具"],
  alternates: alternatesFor("zh", "/tools/geojson-export/"),
  openGraph: { ...ogBase("zh", "/tools/geojson-export/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "KML、GPX、CSV 有什么区别？",
    a: "KML 是 Google Earth 的标记语言，适合在地图软件中可视化；GPX 是 GPS 轨迹标准，常用于运动记录与导航设备；CSV 是纯表格，方便在 Excel 中查看与二次处理。三者适用场景不同。",
  },
  {
    q: "转换后会丢失属性吗？",
    a: "不会。KML 通过 ExtendedData 完整保留属性字段；GPX 用 name 标签保留名称；CSV 将每个属性作为一列输出。多边形的环闭合信息也会在 KML/GPX 中保留。",
  },
  {
    q: "点以外的几何能转成 CSV 吗？",
    a: "可以。点要素会输出经纬度（lng/lat）两列；线、面等非点要素则输出 geometry_type 与 WKT 几何列，便于在表格中保存几何信息。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="geojson-export"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>在左侧粘贴或上传 GeoJSON，选择输出格式（KML / GPX / CSV），右侧实时生成结果，点击下载即可保存。</p>
          <p>常见场景：将采集的 GeoJSON 点数据导出为 CSV 做统计分析；将面数据导出为 KML 在 Google Earth 中展示；将轨迹导出为 GPX 导入导航或运动 App。</p>
        </>
      }
    >
      <GeoJsonExport />
    </ToolPageLayout>
  );
}
