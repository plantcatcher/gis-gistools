import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { GeoJsonFormatter } from "@/components/tools/GeoJsonFormatter";

const title = "GeoJSON 格式化 / 校验";
const description =
  "在线格式化美化、压缩 GeoJSON，并进行结构校验（类型、坐标范围、多边形环闭合），输出要素统计与边界框。浏览器端运行，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: ["GeoJSON格式化", "GeoJSON校验", "GeoJSON美化", "GeoJSON压缩", "GeoJSON验证", "JSON校验", "GeoJSON工具"],
  alternates: alternatesFor("zh", "/tools/geojson-formatter/"),
  openGraph: { ...ogBase("zh", "/tools/geojson-formatter/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "校验会检查哪些内容？",
    a: "检查顶层类型是否正确、要素结构是否合法、坐标是否为有限数字且经纬度在合理范围（经度 -180~180，纬度 -90~90），以及多边形外环是否闭合。错误会逐条列出，便于定位。",
  },
  {
    q: "“格式化美化”和“压缩”有什么区别？",
    a: "美化会给 JSON 添加缩进与换行，便于阅读；压缩则移除所有空白，生成单行紧凑文本，体积更小，适合传输或接口调用。两者都不改变数据本身。",
  },
  {
    q: "多边形“未闭合”的警告要紧吗？",
    a: "多数 GIS 软件会自动闭合首尾不重合的多边形环，因此仅为警告。但若要导入对格式严格的应用（如某些数据库），建议先闭合首尾坐标以避免解析异常。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="geojson-formatter"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>粘贴或上传 GeoJSON 后，点击“格式化美化”或“压缩”调整样式，工具会实时校验结构并展示要素数量、几何类型统计与边界框。可一键复制或下载结果。</p>
          <p>常见场景：调试接口返回的 GeoJSON；在提交给 GIS 软件前做结构体检；把紧凑单行数据展开便于人工核对。</p>
        </>
      }
    >
      <GeoJsonFormatter />
    </ToolPageLayout>
  );
}
