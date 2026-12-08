import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { AreaCalculator } from "@/components/tools/AreaCalculator";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["area-calculator"];
const content = toolContentEn["area-calculator"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/area-calculator/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="area-calculator"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <AreaCalculator />
    </ToolPageLayout>
  );
}
