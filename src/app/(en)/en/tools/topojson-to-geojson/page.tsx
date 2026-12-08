import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { TopoJsonToGeoJson } from "@/components/tools/TopoJsonToGeoJson";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["topojson-to-geojson"];
const content = toolContentEn["topojson-to-geojson"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/topojson-to-geojson/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="topojson-to-geojson"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <TopoJsonToGeoJson />
    </ToolPageLayout>
  );
}
