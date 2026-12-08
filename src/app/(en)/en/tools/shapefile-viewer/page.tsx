import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { ShapefileViewer } from "@/components/tools/ShapefileViewer";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["shapefile-viewer"];
const content = toolContentEn["shapefile-viewer"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/shapefile-viewer/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="shapefile-viewer"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <ShapefileViewer />
    </ToolPageLayout>
  );
}
