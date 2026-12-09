import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { HeatmapGenerator } from "@/components/tools/HeatmapGenerator";

const title = "热力图生成器";
const description =
  "免费在线热力图生成器：粘贴或上传 CSV / GeoJSON 点数据，一键生成交互式热力图。支持权重列、半径强度调节、高德/OSM 底图切换与 PNG 导出。浏览器端渲染，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "热力图生成器",
    "热力图制作",
    "在线热力图",
    "heatmap generator",
    "地图热力图",
    "数据热力图",
    "CSV热力图",
    "经纬度热力图",
  ],
  alternates: alternatesFor("zh", "/tools/heatmap-generator/"),
  openGraph: { ...ogBase("zh", "/tools/heatmap-generator/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "支持什么格式的数据？",
    a: "两种：① CSV 表格，第一行表头需含经纬度列（自动识别 lng/lon/longitude/经度、lat/latitude/纬度 等常见列名），可选 weight/count/value 权重列；② GeoJSON 点数据（Point 要素，weight 属性作为权重）。粘贴或上传文件均可。",
  },
  {
    q: "热力图是怎么计算的？",
    a: "使用 MapLibre GL 的热力图图层，基于核密度估计（KDE）在 GPU 实时渲染：每个点按权重向周围扩散影响，密度越高的区域颜色越暖（蓝→绿→黄→红）。半径控制影响范围，强度控制整体权重缩放，数据变化即时重渲染。",
  },
  {
    q: "能导出图片吗？",
    a: "可以，点击「导出 PNG」把当前地图视图保存为图片。注意导出需要底图瓦片允许跨域访问：OSM / CARTO 底图支持导出，高德底图因跨域限制可能失败，切换底图后重试即可。",
  },
  {
    q: "数据量支持多大？",
    a: "浏览器端 GPU 渲染，几万到几十万个点都能流畅运行，远超一般 BI 工具的在线热力图。全部计算在本机完成，数据不会上传到任何服务器。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="heatmap-generator"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      wide
      guide={
        <>
          <p>
            在左侧粘贴 CSV 数据（第一行表头，含经纬度列，可选权重列）或上传文件，地图会实时渲染热力图。调节半径、强度、透明度滑杆可即时调整效果，底图可在 OSM / 高德之间切换。
          </p>
          <p>
            「导出 PNG」保存当前视图为图片，「下载 GeoJSON」导出标准化点数据供二次开发。全部渲染在浏览器端 GPU 完成，数据不上传。
          </p>
        </>
      }
    >
      <HeatmapGenerator />
    </ToolPageLayout>
  );
}
