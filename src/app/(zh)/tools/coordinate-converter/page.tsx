import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { CoordinateConverter } from "@/components/tools/CoordinateConverter";

const title = "经纬度 / 坐标系转换";
const description =
  "免费在线经纬度坐标系转换工具，支持 WGS84、GCJ02（火星坐标）、BD09（百度坐标）互转，并提供十进制与度分秒（DMS）切换。全部在浏览器端计算，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "经纬度转换",
    "坐标转换",
    "WGS84转GCJ02",
    "GCJ02转WGS84",
    "BD09转换",
    "火星坐标转换",
    "百度坐标转换",
    "度分秒转换",
    "GPS坐标转换",
  ],
  alternates: alternatesFor("zh", "/tools/coordinate-converter/"),
  openGraph: { ...ogBase("zh", "/tools/coordinate-converter/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "WGS84、GCJ02、BD09 有什么区别？",
    a: "WGS84 是 GPS 与国际通用的地理坐标系；GCJ02（火星坐标）是国家测绘局在 WGS84 基础上加密的坐标系，高德、腾讯、谷歌中国地图均使用；BD09 是百度在 GCJ02 基础上再次偏移得到的坐标系，仅百度地图使用。",
  },
  {
    q: "为什么 GPS 定位的坐标在地图上偏移几百米？",
    a: "GPS 设备输出的是 WGS84 坐标，而国内地图（高德、百度等）使用 GCJ02 或 BD09，两者之间存在非线性偏移，直接叠加会导致位置偏移几十到几百米。使用本工具转换后即可正确对齐。",
  },
  {
    q: "转换结果准确吗？",
    a: "WGS84↔GCJ02 采用国测局标准加密算法，GCJ02→WGS84 使用迭代反算，精度可达厘米级；BD09↔GCJ02 采用百度官方偏移公式。实际偏差主要来源于原始坐标本身的采集精度。",
  },
  {
    q: "数据会被上传到服务器吗？",
    a: "不会。所有转换计算都在你的浏览器端完成，坐标数据不会离开本机，可放心使用。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="coordinate-converter"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>
            选择输入坐标所属的坐标系（WGS84 / GCJ02 / BD09），输入坐标后即可实时得到另外两种坐标系的结果。
            支持十进制（如 <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">116.404, 39.915</code>）
            与度分秒（如 <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">116°24&apos;14.4&quot;E</code>）两种输入格式，结果可一键复制。
          </p>
          <p>
            常见场景：将手机 GPS 输出的 WGS84 坐标转为 GCJ02 以便在高德地图标记；或将百度地图拾取的 BD09 坐标转为 WGS84 用于 GIS 系统。
          </p>
        </>
      }
    >
      <CoordinateConverter />
    </ToolPageLayout>
  );
}
