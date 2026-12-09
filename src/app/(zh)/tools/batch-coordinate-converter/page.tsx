import type { Metadata } from "next";
import { alternatesFor, ogBase } from "@/lib/i18n";
import { ToolPageLayout, type Faq } from "@/components/ToolPageLayout";
import { BatchConverter } from "@/components/tools/BatchConverter";

const title = "批量坐标转换";
const description =
  "批量上传 Excel / CSV 坐标数据，一键将 WGS84、GCJ02（火星坐标）、BD09（百度坐标）互转。直接读取 xlsx 文件，结果可下载为 Excel 或 CSV。浏览器端处理，数据不上传。";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "批量坐标转换",
    "CSV坐标转换",
    "批量WGS84转GCJ02",
    "批量坐标偏移",
    "Excel坐标转换",
    "批量经纬度转换",
  ],
  alternates: alternatesFor("zh", "/tools/batch-coordinate-converter/"),
  openGraph: { ...ogBase("zh", "/tools/batch-coordinate-converter/"), title: `${title} | GIS工具箱`, description },
};

const faqs: Faq[] = [
  {
    q: "支持 Excel 文件吗？",
    a: "支持。直接上传 .xlsx 或 .xls 文件即可，无需先另存为 CSV。工具会读取第一个工作表，第一行作为表头，需包含经度和纬度两列（默认列名为 lng 和 lat，可在配置区自定义）。转换结果可下载为 Excel（.xlsx）或 CSV。",
  },
  {
    q: "支持多少条数据？",
    a: "理论上没有数量限制，取决于你的电脑性能与浏览器内存。通常数万条坐标可在几秒内完成转换。表格预览仅显示前 100 行，但「下载 CSV」会导出全部转换结果。",
  },
  {
    q: "转换精度如何？",
    a: "WGS84↔GCJ02 采用国测局标准加密算法，GCJ02→WGS84 使用迭代反算，精度可达厘米级；BD09↔GCJ02 采用百度官方偏移公式。批量转换与单点转换使用同一套算法，结果一致。",
  },
  {
    q: "数据会上传吗？",
    a: "不会。所有 CSV 解析与坐标转换都在你的浏览器端完成，文件内容不会离开本机，可放心处理敏感的位置数据。",
  },
];

export default function Page() {
  return (
    <ToolPageLayout
      slug="batch-coordinate-converter"
      lang="zh"
      title={title}
      description={description}
      faqs={faqs}
      guide={
        <>
          <p>
            切换到「粘贴 CSV」可直接在文本框输入或粘贴坐标数据；切换到「上传文件」可选择本地
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.xlsx</code> /
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.xls</code> /
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.csv</code> /
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.txt</code>
            文件。第一行为表头，需包含经纬度列（默认列名
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">lng</code>、
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">lat</code>，可在配置区修改）；
            Excel 文件读取第一个工作表。
          </p>
          <p>
            在配置区选择源坐标系与目标坐标系，点击「开始转换」即可。结果表格保留原始列并追加转换后的经纬度列（列名加目标坐标系后缀，如
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">lng_gcj02</code>、
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">lat_gcj02</code>），
            失败行会标红并显示原因，可一键下载完整结果。
          </p>
        </>
      }
    >
      <BatchConverter />
    </ToolPageLayout>
  );
}
