import { useTranslation } from "react-i18next";
import { CheckCircle2, PlusCircle } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { plans } from "@/data/pricing-catalog";
import { EXTRA_MODULE_MONTHLY } from "@/data/home-pricing";
import { useFormat } from "@/hooks/useFormat";
import { PlanCard } from "./PlanCard";

/**
 * Plans section rendering key facts strip, billing toggle, annual note,
 * and 5 plan cards in a responsive grid.
 *
 * @param {Object} props
 * @param {"monthly"|"annual"} props.billing
 * @param {(billing: "monthly"|"annual") => void} props.onBillingChange
 * @param {boolean} props.showPrices
 * @param {"default"|"muted"} [props.tone="default"]
 * @returns {import("react").JSX.Element}
 */
export function PlansSection({ billing, onBillingChange, showPrices, tone = "default" }) {
  const { t } = useTranslation();
  const { lng, formatFcfa } = useFormat();

  return (
    <Section tone={tone} spacing="md" className="py-10 md:py-14">
      <Container width="wide">
        <Reveal>
          {/* Accessible section heading */}
          <h2 className="sr-only">{t("pricing:page.plansTitle")}</h2>

          {/* 7.2 Key facts strip */}
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-3 py-1 text-xs font-medium text-fg">
              <CheckCircle2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>{t("pricing:keyFacts.engine")}</span>
            </span>

            {showPrices && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-3 py-1 text-xs font-medium text-fg">
                <PlusCircle className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>
                  {t("pricing:keyFacts.extraModule", {
                    amount: formatFcfa(EXTRA_MODULE_MONTHLY, lng),
                  })}
                </span>
              </span>
            )}
          </div>

          {/* 7.3 Billing toggle: only shown when pricing is public */}
          {showPrices && (
            <div className="mb-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <SegmentedControl
                  name="billing"
                  size="lg"
                  label={t("pricing:page.billingLabel")}
                  value={billing}
                  onChange={onBillingChange}
                  options={[
                    { value: "monthly", label: t("pricing:page.monthly") },
                    { value: "annual", label: t("pricing:page.annual") },
                  ]}
                />

                {/* Polite live region announcing billing period change */}
                <p role="status" aria-live="polite" className="sr-only">
                  {t("pricing:page.announce", {
                    period:
                      billing === "monthly"
                        ? t("pricing:page.periodMonthly")
                        : t("pricing:page.periodAnnual"),
                  })}
                </p>
              </div>

              <p className="mt-2.5 text-xs text-fg-muted">{t("home:pricing.annual")}</p>
            </div>
          )}

          {/* Plan cards grid: 5 plans */}
          <ul
            aria-label={t("pricing:page.plansTitle")}
            className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
          >
            {plans.map((plan) => (
              <li key={plan.id} className="flex">
                <PlanCard plan={plan} billing={billing} showPrices={showPrices} />
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </Section>
  );
}
