import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { GeoJsonEditor } from "@/components/tools/GeoJsonEditor";

const title = "GeoJSON 在线绘制编辑器";
const description =
  "在交互地图上绘制点、线、面，编辑要素属性，导入已有 GeoJSON 并一键导出。浏览器端运行，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["GeoJSON编辑器", "地图绘制", "GeoJSON绘制", "在线绘制点线面", "GeoJSON属性编辑", "地图标注"],
  alternates: alternatesFor("zh", "/tools/geojson-editor/"),
  openGraph: { ...ogBase("zh", "/tools/geojson-editor/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "绘制的要素保存在哪里？",
    a: "全部仅存在于浏览器端内存，不会上传到任何服务器。刷新或关闭页面后数据会清空，请记得及时「下载 .geojson」或复制文本内容备份。",
  },
  {
    q: "支持哪些几何类型？",
    a: "编辑器可绘制点(Point)、线(LineString)、面(Polygon)。导入时同样支持对应的 Multi 类型与 GeometryCollection，会自动拆分为独立要素载入。",
  },
  {
    q: "导入后原有的属性字段会保留吗？",
    a: "会完整保留。导入的 GeoJSON 所有 properties 都会被载入，可在右侧面板查看、编辑、新增或删除字段。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="geojson-editor"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      wide
      guide={
        <>
          <p>选择「画点 / 画线 / 画面」模式后在地图上点击即可添加要素：点单击落点；线、面每点一次加一个顶点，点击「完成绘制」结束（面会自动闭合）。切换到「选择」模式点击要素，可在右侧编辑其名称与自定义属性。</p>
          <p>常见场景：在底图上圈出一片区域做标注；把规划路线画成线要素；手工修正或新建少量矢量数据后再导出给 QGIS、ArcGIS 或接口使用。</p>
        </>
      }
    >
      <GeoJsonEditor />
    </ToolPageLayout>
  );
}
