import { useTranslation } from "react-i18next";
import {
  Layers,
  Users,
  Sparkles,
  Boxes,
  Cable,
  Gauge,
  Headphones,
} from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { IconBadge } from "@/components/ui/IconBadge";

const PRINCIPLE_ITEMS = [
  { id: "plan", icon: Layers },
  { id: "capacity", icon: Users },
  { id: "sector", icon: Sparkles },
  { id: "addons", icon: Boxes },
  { id: "connectors", icon: Cable },
  { id: "usage", icon: Gauge },
  { id: "services", icon: Headphones },
];

/**
 * Principles section explaining how NELIAS subscription prices are built.
 *
 * @param {Object} props
 * @param {"default"|"muted"|"tint"} [props.tone="default"]
 * @returns {import("react").JSX.Element}
 */
export function PrinciplesSection({ tone = "default" }) {
  const { t } = useTranslation();

  return (
    <Section tone={tone} spacing="md" className="py-12 md:py-16">
      <Container>
        <Reveal>
          {/* Header */}
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              {t("pricing:principles.title")}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-fg-muted sm:text-lg">
              {t("pricing:principles.intro")}
            </p>
          </div>

          {/* 7 Principle Items Grid */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="flex flex-col rounded-xl border border-line bg-surface-raised p-5 shadow-2xs"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <IconBadge icon={Icon} tone="azure" size="sm" />
                    <h3 className="font-display text-base font-semibold text-heading">
                      {t(`pricing:principles.items.${item.id}.title`)}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-fg-muted">
                    {t(`pricing:principles.items.${item.id}.text`)}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Commercial formula and Location principle note */}
          <div className="mt-8 space-y-2.5 rounded-xl border border-line bg-surface-raised p-6 text-sm">
            <p className="font-semibold text-heading">{t("pricing:principles.formula")}</p>
            <p className="text-fg-muted leading-relaxed">{t("pricing:principles.location")}</p>
            <p className="text-fg-muted leading-relaxed">{t("pricing:principles.entities")}</p>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
