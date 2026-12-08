import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { HeatmapGenerator } from "@/components/tools/HeatmapGenerator";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["heatmap-generator"];
const content = toolContentEn["heatmap-generator"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/heatmap-generator/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="heatmap-generator"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
      wide
    >
      <HeatmapGenerator />
    </ToolPageLayout>
  );
}
