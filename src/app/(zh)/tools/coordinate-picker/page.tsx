import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { CoordinatePicker } from "@/components/tools/CoordinatePicker";

const title = "地图坐标拾取器";
const description =
  "在交互地图上单击即可拾取经纬度，可切换 OSM（全球，WGS84）或高德（国内，GCJ02）底图，自动换算三套坐标系与度分秒，浏览器端运行，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["坐标拾取", "地图取点", "经纬度拾取", "地图坐标", "点击获取坐标", "WGS84拾取", "坐标拾取器"],
  alternates: alternatesFor("zh", "/tools/coordinate-picker/"),
  openGraph: { ...ogBase("zh", "/tools/coordinate-picker/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "拾取的坐标属于哪个坐标系？",
    a: "取决于你选择的底图：默认 OSM 底图为 WGS84（GPS）；切换到「高德地图（国内）」后，底图瓦片本身是 GCJ02（火星坐标系），拾取到的坐标即属 GCJ02。工具会把当前底图坐标系作为源，自动换算其余两套数值，并给源坐标系一栏标注「底图坐标系」标签。",
  },
  {
    q: "GCJ02 / BD09 坐标有什么用？",
    a: "国内高德、腾讯、谷歌中国地图使用 GCJ02；百度地图使用 BD09。把拾取的 WGS84 坐标转换成对应坐标系后，才能在这些地图上精确定位，否则会偏移几十到几百米。",
  },
  {
    q: "可以在手机上使用吗？",
    a: "可以。页面为响应式设计，在手机浏览器中同样可以缩放地图并点选坐标。所有计算均在设备本地完成，坐标不会上传。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="coordinate-picker"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>在地图上单击任意位置即可拾取该点坐标；也可在输入框手动填写经纬度。地图左上角可切换底图——国内网络推荐「高德地图（国内）」加载更稳。工具会把当前底图坐标系作为源，同步换算出 WGS84、GCJ02、BD09 三套数值与度分秒，点击"复制"即可使用，带「底图坐标系」标签的一栏即你拾取的原始坐标。</p>
          <p>常见场景：从地图直接获取某地点坐标用于打点；为百度/高德地图准备对应坐标系的坐标；校对他人提供的坐标所属系。</p>
        </>
      }
    >
      <CoordinatePicker />
    </ToolPageLayout>
  );
}
