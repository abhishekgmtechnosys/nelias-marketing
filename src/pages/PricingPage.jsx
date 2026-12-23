import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Seo } from "@/components/common/Seo";
import { PageHeader } from "@/components/patterns/PageHeader";
import { SignUpLink } from "@/components/common/SignUpLink";
import { buttonStyles } from "@/components/ui/button-styles";
import { pricingCatalog } from "@/data/pricing-catalog";
import { features } from "@/config/features";
import { track, EVENTS } from "@/lib/analytics";
import { PlansSection } from "@/sections/pricing/PlansSection";
import { PlanComparison } from "@/sections/pricing/PlanComparison";
import { PrinciplesSection } from "@/sections/pricing/PrinciplesSection";
import { ExtensionsSection } from "@/sections/pricing/ExtensionsSection";
import { OptionalChargesSection } from "@/sections/pricing/OptionalChargesSection";
import { PacksSection } from "@/sections/pricing/PacksSection";
import { EnterpriseSection } from "@/sections/pricing/EnterpriseSection";

// TODO(Debass): the title says "Five plans" (the grid has five packs); confirm the wording.

/**
 * Pricing page displaying plans, comparison table, pricing principles,
 * extensions (public only), add-ons and connectors, Industry+ packs, and enterprise.
 *
 * @returns {import("react").JSX.Element}
 */
export default function PricingPage() {
  const { t } = useTranslation();
  const showPrices = features.pricingPublic;
  const [billing, setBilling] = useState("monthly");
  const hasWarnedRef = useRef(false);

  // Track page view
  useEffect(() => {
    track(EVENTS.PRICING_VIEW);
  }, []);

  // Intentional developer warning when pricing is public in DEV but catalog figures are not approved
  useEffect(() => {
    if (
      import.meta.env.DEV &&
      showPrices &&
      !pricingCatalog.approvedForPublic &&
      !hasWarnedRef.current
    ) {
      hasWarnedRef.current = true;
      console.warn(
        "[pricing] Amounts shown are internal commercial reference figures not approved for public publication.",
      );
    }
  }, [showPrices]);

  const handleBillingChange = (newBilling) => {
    setBilling(newBilling);
    track(EVENTS.BILLING_CHANGE, { billing: newBilling });
  };

  return (
    <>
      <Seo pageKey="pricing" />

      {/* 1. Header */}
      <PageHeader
        title={t("home:pricing.title")}
        lead={t("home:pricing.introLocation")}
        tone="tint"
        spacing="md"
        className="py-12 md:py-16 lg:py-20"
        titleClassName="text-3xl sm:text-4xl md:text-5xl lg:text-[2.85rem] xl:text-[3.25rem] lg:leading-[1.1] max-w-[32ch]"
        leadClassName="mt-4 md:mt-5 text-base sm:text-lg lg:text-lead leading-relaxed max-w-2xl"
        actions={
          <div className="flex flex-wrap items-center gap-4">
            <SignUpLink variant="primary" size="lg" location="pricing-hero">
              {t("common:cta.signUp")}
            </SignUpLink>
            <Link to="/demo" className={buttonStyles({ variant: "outline", size: "lg" })}>
              {t("common:cta.bookDemo")}
            </Link>
          </div>
        }
      />

      {/* 2. Plans cards with billing toggle */}
      <PlansSection
        billing={billing}
        onBillingChange={handleBillingChange}
        showPrices={showPrices}
        tone="default"
      />

      {/* 3. Comparison table */}
      <PlanComparison showPrices={showPrices} tone="muted" />

      {/* 4. How your price is built */}
      <PrinciplesSection tone="default" />

      {/* 5. Grow your subscription (rendered only when prices are public) */}
      {showPrices && <ExtensionsSection tone="muted" />}

      {/* 6. Add-ons and connectors */}
      <OptionalChargesSection showPrices={showPrices} tone={showPrices ? "default" : "muted"} />

      {/* 7. Industry+ Packs */}
      <PacksSection showPrices={showPrices} tone={showPrices ? "muted" : "default"} />

      {/* 8. Enterprise block */}
      <EnterpriseSection tone={showPrices ? "default" : "muted"} />
    </>
  );
}
