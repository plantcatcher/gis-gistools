import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { GeoJsonFormatter } from "@/components/tools/GeoJsonFormatter";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["geojson-formatter"];
const content = toolContentEn["geojson-formatter"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/geojson-formatter/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="geojson-formatter"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <GeoJsonFormatter />
    </ToolPageLayout>
  );
}
