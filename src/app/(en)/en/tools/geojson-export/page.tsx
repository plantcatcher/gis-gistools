import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { GeoJsonExport } from "@/components/tools/GeoJsonExport";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["geojson-export"];
const content = toolContentEn["geojson-export"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/geojson-export/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="geojson-export"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <GeoJsonExport />
    </ToolPageLayout>
  );
}
