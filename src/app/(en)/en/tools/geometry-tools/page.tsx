import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { GeometryTools } from "@/components/tools/GeometryTools";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["geometry-tools"];
const content = toolContentEn["geometry-tools"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/geometry-tools/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="geometry-tools"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <GeometryTools />
    </ToolPageLayout>
  );
}
