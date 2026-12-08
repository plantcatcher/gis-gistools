import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { CoordinateConverter } from "@/components/tools/CoordinateConverter";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["coordinate-converter"];
const content = toolContentEn["coordinate-converter"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/coordinate-converter/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="coordinate-converter"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <CoordinateConverter />
    </ToolPageLayout>
  );
}
