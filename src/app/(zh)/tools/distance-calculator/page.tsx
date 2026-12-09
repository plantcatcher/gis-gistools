import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { DistanceCalculator } from "@/components/tools/DistanceCalculator";

const title = "两点距离计算";
const description =
  "免费在线经纬度两点距离计算工具，同时提供 Haversine 球面距离与 Vincenty 椭球精确距离，支持米、千米、英里、海里单位换算。全部在浏览器端计算。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["经纬度距离", "两点距离", "Haversine", "Vincenty", "球面距离", "地理距离计算", "坐标距离"],
  alternates: alternatesFor("zh", "/tools/distance-calculator/"),
  openGraph: { ...ogBase("zh", "/tools/distance-calculator/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  { q: "Haversine 和 Vincenty 有什么区别？", a: "Haversine 假设地球是完美球体，计算速度快但精度约 0.3%；Vincenty 基于 WGS84 椭球参数，精度可达 0.5mm，更适合需要高精度的场景。" },
  { q: "为什么两种算法结果略有不同？", a: "地球并非完美球体而是椭球体（赤道半径大于极半径），Haversine 使用平均半径忽略了这一扁率，Vincenty 则考虑了椭球形状，因此结果存在数百米的差异属正常现象。" },
  { q: "支持哪些单位？", a: "支持米（m）、千米（km）、英里（mi）、海里（nmi）四种单位的实时换算。" },
  { q: "数据会上传吗？", a: "不会。所有计算在浏览器端完成，坐标数据不离开本机。" },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="distance-calculator"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>输入两个点的经纬度坐标（WGS84），工具会同时计算 Haversine 球面距离和 Vincenty 椭球精确距离。可在米、千米、英里、海里之间切换单位。Vincenty 算法基于 WGS84 椭球参数，精度优于 1mm。</p>
        </>
      }
    >
      <DistanceCalculator />
    </ToolPageLayout>
  );
}
