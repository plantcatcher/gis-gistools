import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { GpxToGeoJson } from "@/components/tools/GpxToGeoJson";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["gpx-to-geojson"];
const content = toolContentEn["gpx-to-geojson"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/gpx-to-geojson/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="gpx-to-geojson"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <GpxToGeoJson />
    </ToolPageLayout>
  );
}
