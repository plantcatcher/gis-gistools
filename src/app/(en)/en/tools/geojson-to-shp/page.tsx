import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { GeoJsonToShp } from "@/components/tools/GeoJsonToShp";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["geojson-to-shp"];
const content = toolContentEn["geojson-to-shp"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/geojson-to-shp/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="geojson-to-shp"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <GeoJsonToShp />
    </ToolPageLayout>
  );
}
