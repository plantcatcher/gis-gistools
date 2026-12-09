import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { AreaCalculator } from "@/components/tools/AreaCalculator";

const title = "多边形面积计算";
const description =
  "免费在线经纬度多边形面积计算工具，根据多个经纬度顶点计算球面多边形面积，支持平方米、平方千米、亩、公顷、英亩单位换算。适用于地块、行政区面积估算。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["多边形面积", "球面面积", "地块面积", "经纬度面积", "地理面积计算", "亩计算", "面积换算"],
  alternates: alternatesFor("zh", "/tools/area-calculator/"),
  openGraph: { ...ogBase("zh", "/tools/area-calculator/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  { q: "面积计算的原理是什么？", a: "采用球面多边形面积公式，基于球面过剩角（spherical excess）原理，将经纬度顶点序列在球面上闭合后计算其所围区域的面积，使用地球平均半径 6371008.8m。" },
  { q: "结果准确吗？", a: "球面面积公式精度足以满足地块、行政区等宏观面积估算需求。对于极高精度要求（如地籍测量），建议使用基于椭球的精确面积算法。" },
  { q: "顶点顺序有要求吗？", a: "顶点需按顺时针或逆时针顺序排列，首尾会自动闭合。顺序混乱会导致自相交，面积计算可能不准确。" },
  { q: "支持哪些面积单位？", a: "支持平方米（m²）、平方千米（km²）、亩、公顷（ha）、英亩（acre）五种单位的实时换算。" },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="area-calculator"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>输入多边形各顶点的经纬度坐标（WGS84），至少 3 个点。顶点按顺序连接形成闭合多边形，首尾自动相连。可随时添加或删除顶点，面积实时计算。支持平方米、平方千米、亩、公顷、英亩五种单位换算。</p>
        </>
      }
    >
      <AreaCalculator />
    </ToolPageLayout>
  );
}
