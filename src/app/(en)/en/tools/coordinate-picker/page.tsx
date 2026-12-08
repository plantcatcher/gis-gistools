import type { Metadata } from "next";
import { ToolPageLayout, GuideParagraph } from "@/components/ToolPageLayout";
import { CoordinatePicker } from "@/components/tools/CoordinatePicker";
import { toolContentEn } from "@/lib/tools.en";
import { toolsEn } from "@/lib/tools.i18n";
import { pageMetadata } from "@/lib/i18n";

const text = toolsEn["coordinate-picker"];
const content = toolContentEn["coordinate-picker"];

export const metadata: Metadata = pageMetadata({
  lang: "en",
  path: "/tools/coordinate-picker/",
  title: text.title,
  description: text.description,
  keywords: text.keywords,
});

export default function Page() {
  return (
    <ToolPageLayout
      slug="coordinate-picker"
      lang="en"
      title={text.title}
      description={text.description}
      faqs={content.faqs}
      guide={content.guide.map((p, i) => <GuideParagraph key={i} text={p} />)}
    >
      <CoordinatePicker />
    </ToolPageLayout>
  );
}
