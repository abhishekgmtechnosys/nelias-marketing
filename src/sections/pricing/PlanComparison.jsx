import { useTranslation } from "react-i18next";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { DataTable } from "@/components/patterns/DataTable";
import { useFormat } from "@/hooks/useFormat";
import { getHomePricing, MODULES_INCLUDED, FREE_TRIAL } from "@/data/home-pricing";
import { planFeatures } from "@/data/plan-features";

/**
 * Plan comparison table section.
 * Displays specs, capacity limits, and service commitments across all five plans.
 *
 * @param {Object} props
 * @param {boolean} props.showPrices
 * @param {"default"|"muted"} [props.tone="muted"]
 * @returns {import("react").JSX.Element}
 */
export function PlanComparison({ showPrices, tone = "muted" }) {
  const { t } = useTranslation();
  const { lng, formatNumber, formatFcfa } = useFormat();
  const homePricing = getHomePricing();
  const plansData = homePricing.plans;

  const head = [
    "",
    t("home:pricing.table.plans.solo"),
    t("home:pricing.table.plans.start"),
    t("home:pricing.table.plans.business"),
    t("home:pricing.table.plans.professional"),
    t("home:pricing.table.plans.enterprise"),
  ];

  const rows = [
    ...(showPrices
      ? [
          [
            t("home:pricing.table.rows.monthly"),
            formatFcfa(plansData.solo.monthly, lng),
            formatFcfa(plansData.start.monthly, lng),
            formatFcfa(plansData.business.monthly, lng),
            formatFcfa(plansData.professional.monthly, lng),
            t("home:pricing.table.onQuote"),
          ],
          [
            t("home:pricing.table.rows.annual"),
            formatFcfa(plansData.solo.annual, lng),
            formatFcfa(plansData.start.annual, lng),
            formatFcfa(plansData.business.annual, lng),
            formatFcfa(plansData.professional.annual, lng),
            t("home:pricing.table.onQuote"),
          ],
        ]
      : []),
    [
      t("pricing:compare.rows.annualBenefit"),
      t("pricing:compare.values.twoMonthsFree"),
      t("pricing:compare.values.twoMonthsFree"),
      t("pricing:compare.values.twoMonthsFree"),
      t("pricing:compare.values.twoMonthsFree"),
      t("pricing:compare.values.contractual"),
    ],
    ...(FREE_TRIAL.show
      ? [
          [
            t("pricing:compare.rows.trial"),
            t("pricing:compare.values.fifteenDays"),
            t("pricing:compare.values.fifteenDays"),
            t("pricing:compare.values.fifteenDays"),
            t("pricing:compare.values.fifteenDays"),
            t("pricing:compare.values.onRequest"),
          ],
        ]
      : []),
    [
      t("home:pricing.table.rows.modules"),
      formatNumber(MODULES_INCLUDED.solo, lng),
      formatNumber(MODULES_INCLUDED.start, lng),
      formatNumber(MODULES_INCLUDED.business, lng),
      formatNumber(MODULES_INCLUDED.professional, lng),
      t("home:pricing.table.custom"),
    ],
    [
      t("home:pricing.table.rows.users"),
      formatNumber(plansData.solo.users, lng),
      formatNumber(plansData.start.users, lng),
      formatNumber(plansData.business.users, lng),
      formatNumber(plansData.professional.users, lng),
      t("home:pricing.table.asNeeded"),
    ],
    [
      t("home:pricing.table.rows.entities"),
      formatNumber(plansData.solo.legalEntities, lng),
      formatNumber(plansData.start.legalEntities, lng),
      formatNumber(plansData.business.legalEntities, lng),
      formatNumber(plansData.professional.legalEntities, lng),
      t("home:pricing.table.multiEntity"),
    ],
    [
      t("home:pricing.table.rows.storage"),
      t("pricing:page.storageValue", {
        value: formatNumber(plansData.solo.storageGb, lng),
      }),
      t("pricing:page.storageValue", {
        value: formatNumber(plansData.start.storageGb, lng),
      }),
      t("pricing:page.storageValue", {
        value: formatNumber(plansData.business.storageGb, lng),
      }),
      t("pricing:page.storageValue", {
        value: formatNumber(plansData.professional.storageGb, lng),
      }),
      t("home:pricing.table.sizedToNeed"),
    ],
    [
      t("pricing:compare.rows.profile"),
      t("pricing:compare.values.included"),
      t("pricing:compare.values.included"),
      t("pricing:compare.values.included"),
      t("pricing:compare.values.included"),
      t("pricing:compare.values.included"),
    ],
    [
      t("pricing:compare.rows.baseConfig"),
      t("pricing:compare.values.baseConfigIncluded"),
      t("pricing:compare.values.baseConfigIncluded"),
      t("pricing:compare.values.baseConfigIncluded"),
      t("pricing:compare.values.baseConfigIncluded"),
      t("pricing:compare.values.baseConfigIncluded"),
    ],
    [
      t("pricing:compare.rows.workflows"),
      t(`pricing:compare.values.workflows.${planFeatures.workflows.solo}`),
      t(`pricing:compare.values.workflows.${planFeatures.workflows.start}`),
      t(`pricing:compare.values.workflows.${planFeatures.workflows.business}`),
      t(`pricing:compare.values.workflows.${planFeatures.workflows.professional}`),
      t(`pricing:compare.values.workflows.${planFeatures.workflows.enterprise}`),
    ],
    [
      t("pricing:compare.rows.api"),
      t(`pricing:compare.values.api.${planFeatures.api.solo}`),
      t(`pricing:compare.values.api.${planFeatures.api.start}`),
      t(`pricing:compare.values.api.${planFeatures.api.business}`),
      t(`pricing:compare.values.api.${planFeatures.api.professional}`),
      t(`pricing:compare.values.api.${planFeatures.api.enterprise}`),
    ],
    [
      t("pricing:compare.rows.portal"),
      t(`pricing:compare.values.${planFeatures.portal.solo}`),
      t(`pricing:compare.values.${planFeatures.portal.start}`),
      t(`pricing:compare.values.${planFeatures.portal.business}`),
      t(`pricing:compare.values.${planFeatures.portal.professional}`),
      t(`pricing:compare.values.${planFeatures.portal.enterprise}`),
    ],
    [
      t("pricing:compare.rows.bi"),
      t(`pricing:compare.values.${planFeatures.bi.solo}`),
      t(`pricing:compare.values.${planFeatures.bi.start}`),
      t(`pricing:compare.values.${planFeatures.bi.business}`),
      t(`pricing:compare.values.${planFeatures.bi.professional}`),
      t(`pricing:compare.values.${planFeatures.bi.enterprise}`),
    ],
    [
      t("home:pricing.table.rows.level"),
      t(`home:pricing.table.levels.solo`),
      t(`home:pricing.table.levels.start`),
      t(`home:pricing.table.levels.business`),
      t(`home:pricing.table.levels.professional`),
      t(`home:pricing.table.levels.enterprise`),
    ],
    [
      t("pricing:compare.rows.hosting"),
      t(`pricing:compare.values.hosting.${planFeatures.hosting.solo}`),
      t(`pricing:compare.values.hosting.${planFeatures.hosting.start}`),
      t(`pricing:compare.values.hosting.${planFeatures.hosting.business}`),
      t(`pricing:compare.values.hosting.${planFeatures.hosting.professional}`),
      t(`pricing:compare.values.hosting.${planFeatures.hosting.enterprise}`),
    ],
  ];

  return (
    <Section tone={tone} spacing="md" className="py-10 md:py-14">
      <Container>
        <Reveal>
          <div className="mb-6">
            <h2
              id="plan-compare-heading"
              className="font-display text-2xl font-bold text-heading sm:text-3xl"
            >
              {t("pricing:compare.title")}
            </h2>
          </div>

          <DataTable
            labelledBy="plan-compare-heading"
            head={head}
            rows={rows}
            highlightColumn={3}
            minWidth="min-w-[48rem]"
          />
        </Reveal>
      </Container>
    </Section>
  );
}
