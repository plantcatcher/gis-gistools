import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { Geocode } from "@/components/tools/Geocode";

const title = "地址转经纬度（地理编码）";
const description =
  "免费在线地理编码工具：输入地址查询经纬度坐标，支持批量查询（每行一个地址），结果含 GCJ02 / BD09 换算，可下载 CSV / GeoJSON。基于 OpenStreetMap Nominatim，无需密钥。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "地址转经纬度",
    "地理编码",
    "地址转坐标",
    "geocoding",
    "地址查询经纬度",
    "批量地址转坐标",
    "地名转经纬度",
  ],
  alternates: alternatesFor("zh", "/tools/geocode/"),
  openGraph: { ...ogBase("zh", "/tools/geocode/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "什么是地理编码？",
    a: "地理编码（Geocoding）是把地址、地名转换为经纬度坐标的过程。典型场景：把客户地址表转成地图标注点、把学校/医院名录转为空间数据、为 Excel 表格补充经纬度列。反方向的操作（坐标转地址）叫逆地理编码。",
  },
  {
    q: "批量查询有限制吗？",
    a: "本工具使用 OpenStreetMap Nominatim 公共接口，限流约每秒 1 次，因此批量查询逐条进行并在页面实时显示进度，可随时停止。几十条以内的批量查询完全够用；成百上千条的生产级需求建议使用高德/百度开放平台 API（需注册密钥）。",
  },
  {
    q: "中文地址识别效果怎么样？",
    a: "城市、区县、乡镇级地名识别良好；门牌级精度取决于 OpenStreetMap 社区数据在该地区的覆盖完整度，一二线城市通常可到道路/社区级。查询结果会返回匹配类型与完整标准地址，方便判断匹配质量。",
  },
  {
    q: "返回的是什么坐标系？",
    a: "接口返回 WGS84 经纬度。下载的 CSV 同时包含 GCJ02（火星坐标）与 BD09（百度坐标）换算列，方便直接用于国内地图。GeoJSON 下载为标准 WGS84。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="geocode"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>
            在输入框中每行填写一个地址（支持中文、英文或混合），点击「开始查询」。结果表格显示每条地址的经纬度、匹配到的标准地址，成功的第一条会在地图上标出。
          </p>
          <p>
            「下载 CSV」包含 WGS84、GCJ02、BD09 三套坐标列；「下载 GeoJSON」可直接用于地图开发。接口为 OpenStreetMap Nominatim 公共服务，请求由浏览器直连，地址数据不经过本站。
          </p>
        </>
      }
    >
      <Geocode />
    </ToolPageLayout>
  );
}
