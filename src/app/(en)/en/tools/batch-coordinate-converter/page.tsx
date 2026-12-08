import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { BatchConverter } from "@/components/tools/BatchConverter";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["batch-coordinate-converter"];
const content = toolContentEn["batch-coordinate-converter"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/batch-coordinate-converter/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="batch-coordinate-converter"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <BatchConverter />
    </ToolPageLayout>
  );
}
