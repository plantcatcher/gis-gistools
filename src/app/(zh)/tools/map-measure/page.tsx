import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { MapMeasure } from "@/components/tools/MapMeasure";

const title = "地图测距测面";
const description =
  "免费在线地图测距测面工具：在地图上连点测量距离、圈地测量面积与周长，支持千米/英里/亩/公顷单位换算与分享链接还原。浏览器端计算，无需安装。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "地图测距",
    "在线测距",
    "地图测量距离",
    "地图测面积",
    "圈地面积",
    "亩数测量",
    "测亩",
    "地图测量工具",
  ],
  alternates: alternatesFor("zh", "/tools/map-measure/"),
  openGraph: { ...ogBase("zh", "/tools/map-measure/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "测距精度如何？",
    a: "距离按 Haversine 球面公式逐段计算，误差约 0.3%，满足日常测量需求；面积按球面多边形（球面过剩角）公式计算。适合地块估算、路线规划等宏观场景，法定测绘请使用专业仪器。",
  },
  {
    q: "怎么结束一段测量？",
    a: "双击地图或点击「完成」按钮即可结束当前测量段，之后继续单击地图会开始新的一段，多段结果分别显示并累加。点击「撤销上一点」可逐步回退，「清空」重新开始。",
  },
  {
    q: "测面模式下面积是怎么算的？",
    a: "至少单击 3 个点围成多边形后，工具自动把首尾闭合，按球面多边形面积公式计算，支持平方米、平方千米、亩、公顷、英亩换算。顶点顺序按你点击的顺序连接。",
  },
  {
    q: "能把测量结果发给别人吗？",
    a: "可以。点击「复制分享链接」，测量点会编码进链接（URL hash），对方打开链接就能在地图上看到同样的测量。数据只存在链接里，不经过服务器。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="map-measure"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      wide
      guide={
        <>
          <p>
            选择「测距」或「测面」模式后，在地图上单击添加测量点：测距模式逐段显示长度并累计总长；测面模式至少 3 个点围合后显示周长与面积。双击或点击「完成」结束当前段，可连续测量多段。
          </p>
          <p>
            地图左上角可切换底图（国内推荐高德底图，加载更稳）；结果支持千米 / 米 / 英里与平方米 / 亩 / 公顷等单位换算。点击「复制分享链接」可把测量结果发给他人，打开链接即还原。
          </p>
        </>
      }
    >
      <MapMeasure />
    </ToolPageLayout>
  );
}
