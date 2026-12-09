import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { ReverseGeocode } from "@/components/tools/ReverseGeocode";

const title = "逆地理编码";
const description =
  "免费在线逆地理编码工具：输入或地图拾取经纬度，查询该位置的详细地址（国家、省、市、区县、道路、门牌）。基于 OpenStreetMap Nominatim，无需密钥，支持复制结果。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "逆地理编码",
    "经纬度查地址",
    "坐标转地址",
    "经纬度转地址",
    "reverse geocoding",
    "经纬度查询位置",
    "坐标查地址",
  ],
  alternates: alternatesFor("zh", "/tools/reverse-geocode/"),
  openGraph: { ...ogBase("zh", "/tools/reverse-geocode/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "什么是逆地理编码？",
    a: "逆地理编码（Reverse Geocoding）是把经纬度坐标转换为人类可读地址的过程，与地理编码（地址转坐标）方向相反。典型用途：GPS 轨迹点落地为实际地名、照片定位信息解读、用户上报坐标的位置确认。",
  },
  {
    q: "用的是什么数据源？精度如何？",
    a: "使用 OpenStreetMap 的 Nominatim 公共接口。全球覆盖良好，门牌级精度因地区而异：欧美城市通常到门牌号，中国大陆区域依赖 OSM 社区数据完整度，城区一般可到道路/社区级。",
  },
  {
    q: "需要什么坐标系？",
    a: "接口按 WGS84 经纬度查询。从地图拾取的坐标会根据当前底图自动换算为 WGS84 再查询，无需手动处理。如果你手头是 GCJ02（火星坐标）或 BD09 坐标，可先用「经纬度/坐标系转换」工具转为 WGS84。",
  },
  {
    q: "有使用限制吗？",
    a: "Nominatim 公共接口限流约每秒 1 次，适合单点查询。请求直接从你的浏览器发出到 OpenStreetMap，坐标不经过本站服务器。批量逆地理编码需求建议使用高德/百度开放平台 API 或自建 Nominatim 服务。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="reverse-geocode"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>
            在地图上单击任意位置自动填入经纬度，或手动输入坐标，点击「查询地址」。结果包含完整格式化地址与分级组成（国家、省/州、城市、区县、道路、门牌号等），可一键复制。
          </p>
          <p>
            接口为 OpenStreetMap Nominatim 公共服务，请求由浏览器直连、不经过本站。中国大陆区域的地址粒度取决于 OSM 社区数据覆盖，城区一般可到道路级。
          </p>
        </>
      }
    >
      <ReverseGeocode />
    </ToolPageLayout>
  );
}
