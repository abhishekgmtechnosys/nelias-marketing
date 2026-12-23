import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { Alert } from "@/components/ui/Alert";
import { optionalCharges } from "@/data/pricing-catalog";
import { useFormat } from "@/hooks/useFormat";
import { describeRule } from "./price-format";
import { cn } from "@/lib/cn";

const CONNECTOR_EXAMPLE_KEYS = {
  "connector-standard": "standard",
  "connector-business": "business",
  "connector-premium": "premium",
  "connector-custom": "custom",
};

/**
 * Expandable Add-ons and Connectors section.
 *
 * @param {Object} props
 * @param {boolean} [props.showPrices=false]
 * @param {"default"|"muted"} [props.tone="muted"]
 * @returns {import("react").JSX.Element}
 */
export function OptionalChargesSection({ showPrices = false, tone = "muted" }) {
  const { t } = useTranslation();
  const { lng } = useFormat();
  const [expanded, setExpanded] = useState(true);

  return (
    <Section tone={tone} spacing="md" className="py-10 md:py-14">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-heading sm:text-3xl">
                {t("pricing:addons.title")}
              </h2>
              <p className="mt-2 max-w-2xl text-base text-fg-muted">
                {t("pricing:page.optionalLead")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 self-start rounded-md border border-line bg-surface-raised px-4 py-2 text-sm font-semibold text-fg-strong shadow-2xs transition-colors hover:bg-surface-muted hover:text-heading sm:self-center"
            >
              <span>{expanded ? t("pricing:addons.hide") : t("pricing:addons.show")}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-200",
                  expanded && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>
          </div>

          {expanded && (
            <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
              {/* 1. Add-ons Table */}
              <div className="space-y-3">
                <h3 className="font-display text-lg font-semibold text-heading">
                  {t("pricing:optional.groups.addOns")}
                </h3>
                <ResponsiveTable
                  caption={t("pricing:optional.groups.addOns")}
                  captionHidden={true}
                  label={t("pricing:optional.groups.addOns")}
                  tableClassName="min-w-full"
                >
                  <thead>
                    <tr>
                      <th scope="col" className={showPrices ? "w-1/2 min-w-[9.5rem]" : "w-full min-w-[9.5rem]"}>
                        {t("pricing:addons.head.addon")}
                      </th>
                      {showPrices && (
                        <th scope="col" className="w-1/2 min-w-[10rem]">
                          {t("pricing:addons.head.price")}
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {optionalCharges.addOns.map(({ id, rule }) => (
                      <tr key={id}>
                        <th scope="row" className="font-medium text-fg">
                          {t(`pricing:optional.items.${id}`)}
                        </th>
                        {showPrices && (
                          <td className="font-semibold text-heading tabular-nums">
                            {describeRule(rule, t, lng)}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </ResponsiveTable>
              </div>

              {/* 2. Connectors Table */}
              <div className="space-y-3">
                <h3 className="font-display text-lg font-semibold text-heading">
                  {t("pricing:optional.groups.connectors")}
                </h3>
                <ResponsiveTable
                  caption={t("pricing:optional.groups.connectors")}
                  captionHidden={true}
                  label={t("pricing:optional.groups.connectors")}
                  tableClassName="min-w-full"
                >
                  <thead>
                    <tr>
                      <th scope="col" className="min-w-[8rem]">
                        {t("pricing:addons.head.category")}
                      </th>
                      {showPrices && (
                        <th scope="col" className="min-w-[9rem]">
                          {t("pricing:addons.head.price")}
                        </th>
                      )}
                      <th scope="col" className="min-w-[10rem]">
                        {t("pricing:addons.head.examples")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {optionalCharges.connectors.map(({ id, rule }) => {
                      const exampleKey = CONNECTOR_EXAMPLE_KEYS[id] || "standard";
                      return (
                        <tr key={id}>
                          <th scope="row" className="font-medium text-fg">
                            {t(`pricing:optional.items.${id}`)}
                          </th>
                          {showPrices && (
                            <td className="font-semibold text-heading tabular-nums">
                              {describeRule(rule, t, lng)}
                            </td>
                          )}
                          <td className="text-xs text-fg-muted sm:text-sm">
                            {t(`pricing:addons.examples.${exampleKey}`)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </ResponsiveTable>
              </div>
            </div>
          )}

          {/* Pricing disclaimer note & Third-party providers note */}
          <div className="mt-8 max-w-3xl space-y-4">
            <Alert tone="note">{t("pricing:disclaimer")}</Alert>
            <p className="text-xs leading-relaxed text-fg-muted">{t("pricing:thirdParty")}</p>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
