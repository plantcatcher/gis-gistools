import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { KmlToGeoJson } from "@/components/tools/KmlToGeoJson";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["kml-to-geojson"];
const content = toolContentEn["kml-to-geojson"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/kml-to-geojson/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="kml-to-geojson"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <KmlToGeoJson />
    </ToolPageLayout>
  );
}
