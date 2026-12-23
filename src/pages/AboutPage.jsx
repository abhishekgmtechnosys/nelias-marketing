import { useMemo } from "react";
import { AboutContext, HomeContext, useAboutTranslation, useCms } from "@/hooks/useCms";
import { aboutCopy, aboutContact, homeCopy } from "@/lib/cms/content";
import { mediaUrl } from "@/lib/cms/client";
import { Seo } from "@/components/common/Seo";
import { PageHeader } from "@/components/patterns/PageHeader";
import { StorySection } from "@/sections/about/StorySection";
import { WhySection } from "@/sections/home/WhySection";
import { AnswerSection } from "@/sections/about/AnswerSection";
import { MissionSection } from "@/sections/about/MissionSection";
import { VisionSection } from "@/sections/about/VisionSection";
import { AboutClosing } from "@/sections/about/AboutClosing";

// TODO(Debass): the About copy comes from NELIAS_About_Us_For_Rahul_EN.docx and replaces the earlier PDF Section 9 text (headline "Built from African business realities. Designed for broader ambition.", the Abidjan description and the one-sentence vision). Confirm.
export default function AboutPage() {
  const { data: about } = useCms("page", { slug: "/about" });
  const { data: home } = useCms("home");
  const copy = useMemo(() => aboutCopy(about), [about]);
  const sharedHome = useMemo(() => homeCopy(home), [home]);

  return (
    <AboutContext.Provider value={copy}>
      <HomeContext.Provider value={sharedHome}>
        <AboutContent about={about} />
      </HomeContext.Provider>
    </AboutContext.Provider>
  );
}

function AboutContent({ about }) {
  const { t } = useAboutTranslation();
  const image = mediaUrl(about?.page?.seo?.og_image, about?.lang, about?.etag);

  return (
    <>
      <Seo
        pageKey="about"
        title={t("seo:about.title")}
        description={t("seo:about.description")}
        image={image}
      />
      <PageHeader
        title={t("about:header.title")}
        lead={t("about:header.lead")}
        tone="tint"
        spacing="sm"
        accent={true}
      />
      <StorySection />
      <WhySection tone="muted" headingId="about-why-heading" />
      <AnswerSection tone="default" />
      <MissionSection />
      <VisionSection />
      <AboutClosing contactUrl={aboutContact(about?.page).url} />
    </>
  );
}
