import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { MapMeasure } from "@/components/tools/MapMeasure";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["map-measure"];
const content = toolContentEn["map-measure"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/map-measure/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="map-measure"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
      wide
    >
      <MapMeasure />
    </ToolPageLayout>
  );
}
