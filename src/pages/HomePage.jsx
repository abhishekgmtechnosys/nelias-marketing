import { useMemo } from "react";
import { HomeContext, useCms, useHomeTranslation } from "@/hooks/useCms";
import { mediaUrl } from "@/lib/cms/client";
import { homeCopy, homeSection } from "@/lib/cms/content";
import { Seo } from "@/components/common/Seo";
import { HomeHero } from "@/sections/home/HomeHero";
import { ModulesSection } from "@/sections/home/ModulesSection";
import { HomePricingSection } from "@/sections/home/HomePricingSection";
import { SecuritySection } from "@/sections/home/SecuritySection";
import { WhySection } from "@/sections/home/WhySection";
import { AboutSection } from "@/sections/home/AboutSection";
import { HomeFinalCta } from "@/sections/home/HomeFinalCta";
import { features } from "@/config/features";

// TODO(Debass): the document's problem, platform, configurator, hosting, sector packs and FAQ parts are intentionally not on Home.

/**
 * Home page for the NELIAS marketing portal.
 * Structured into exactly seven sections according to the 26 October 2026 content specification.
 */
export default function HomePage() {
  const { data: home, pending } = useCms("home");
  const copy = useMemo(() => homeCopy(home), [home]);
  if (pending) {
    return (
      <div aria-busy="true" className="min-h-screen">
        <div aria-hidden="true" className="mx-auto max-w-7xl space-y-6 px-6 py-16 md:py-20">
          <div className="h-4 w-44 rounded-sm bg-surface-muted" />
          <div className="h-12 w-3/4 max-w-md rounded-md bg-surface-muted" />
          <div className="h-5 w-5/6 max-w-lg rounded-sm bg-surface-muted" />
        </div>
      </div>
    );
  }
  return (
    <HomeContext.Provider value={copy}>
      <HomeContent home={home} />
    </HomeContext.Provider>
  );
}

function HomeContent({ home }) {
  const section = (key) => homeSection(home?.page, key);
  const image = mediaUrl(home?.page?.seo?.og_image, home?.lang, home?.etag);
  const { t } = useHomeTranslation();

  // TODO(Debass): the document gives the description with "public prices in FCFA"; while prices are not public it is shortened to its first two sentences.
  const seoTitle = t("home:seo.title");
  const seoDescription = features.pricingPublic
    ? t("home:seo.description")
    : t("home:seo.descriptionNoPrices");

  return (
    <>
      <Seo pageKey="home" title={seoTitle} description={seoDescription} image={image} />
      <HomeHero cms={section("hero")} />
      <ModulesSection cms={section("modules-section")} />
      <HomePricingSection />
      <SecuritySection cms={section("security-section")} />
      <WhySection cms={section("why-section")} />
      <AboutSection cms={section("about-section")} />
      <HomeFinalCta cms={section("final-cta")} />
    </>
  );
}
