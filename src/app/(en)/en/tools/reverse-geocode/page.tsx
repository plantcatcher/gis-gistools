import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { ReverseGeocode } from "@/components/tools/ReverseGeocode";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["reverse-geocode"];
const content = toolContentEn["reverse-geocode"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/reverse-geocode/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="reverse-geocode"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <ReverseGeocode />
    </ToolPageLayout>
  );
}
