import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { DistanceCalculator } from "@/components/tools/DistanceCalculator";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["distance-calculator"];
const content = toolContentEn["distance-calculator"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/distance-calculator/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="distance-calculator"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <DistanceCalculator />
    </ToolPageLayout>
  );
}
