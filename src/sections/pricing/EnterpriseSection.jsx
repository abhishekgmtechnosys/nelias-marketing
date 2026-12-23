import { useTranslation } from "react-i18next";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Panel } from "@/components/ui/Panel";
import { CtaLink } from "@/components/common/CtaLink";

// TODO(Debass): hosting wording (Shared included in SOLO, TPE, BUSINESS and PROFESSIONAL; Sovereign / Hybrid / On-Premise on quote) must stay consistent with the legal documents and the FAQ answer on hosting.

const ENTERPRISE_CARD_KEYS = ["enterprise", "sovereign", "hybrid"];

/**
 * Enterprise section highlighting tailored deployments, sovereignty, and SLA.
 *
 * @param {Object} props
 * @param {"default"|"muted"} [props.tone="muted"]
 * @returns {import("react").JSX.Element}
 */
export function EnterpriseSection({ tone = "muted" }) {
  const { t } = useTranslation();

  return (
    <Section tone={tone} spacing="md" className="py-10 md:py-14">
      <Container>
        <Reveal>
          <Panel tone="tint" padding="lg">
            <h2 className="font-display text-2xl font-bold text-heading sm:text-3xl">
              {t("home:pricing.table.plans.enterprise")}
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-fg-muted sm:text-lg">
              {t("home:pricing.enterprise")}
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">
              {t("pricing:enterprisePage.intro")}
            </p>

            {/* Three architecture / deployment cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {ENTERPRISE_CARD_KEYS.map((key) => (
                <div
                  key={key}
                  className="flex flex-col rounded-xl border border-line bg-surface-raised p-5 shadow-2xs"
                >
                  <h3 className="font-display text-base font-semibold text-heading">
                    {t(`pricing:enterprisePage.items.${key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                    {t(`pricing:enterprisePage.items.${key}.text`)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <CtaLink to="/contact" variant="primary" size="md" location="pricing-enterprise">
                {t("common:cta.talkToExpert")}
              </CtaLink>
            </div>
          </Panel>
        </Reveal>
      </Container>
    </Section>
  );
}
