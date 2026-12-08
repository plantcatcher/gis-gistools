import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { UtmConverter } from "@/components/tools/UtmConverter";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["utm-converter"];
const content = toolContentEn["utm-converter"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/utm-converter/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="utm-converter"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <UtmConverter />
    </ToolPageLayout>
  );
}
