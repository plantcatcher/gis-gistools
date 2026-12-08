import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { WktConverter } from "@/components/tools/WktConverter";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["wkt-converter"];
const content = toolContentEn["wkt-converter"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/wkt-converter/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="wkt-converter"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <WktConverter />
    </ToolPageLayout>
  );
}
