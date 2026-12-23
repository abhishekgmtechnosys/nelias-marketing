import { useTranslation } from "react-i18next";
import {
  Boxes,
  Users,
  Building2,
  HardDrive,
  Sparkles,
  Layers,
  Calculator,
  Info,
} from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/patterns/DataTable";
import { useFormat } from "@/hooks/useFormat";
import {
  getHomePricing,
  MODULES_INCLUDED,
  extraModulesCost,
  composeMonthly,
} from "@/data/home-pricing";

/**
 * Extensions pricing section displaying modular capacity, visual calculation card,
 * and realistic composition examples.
 * Shown only when features.pricingPublic is enabled.
 *
 * @param {Object} props
 * @param {"default"|"muted"} [props.tone="muted"]
 * @returns {import("react").JSX.Element}
 */
export function ExtensionsSection({ tone = "muted" }) {
  const { t } = useTranslation();
  const { lng, formatNumber, formatFcfa } = useFormat();
  const { extensions, plans } = getHomePricing();

  const extensionItems = [
    {
      id: "module",
      icon: Boxes,
      label: t("pricing:grow.items.module.label"),
      value: t("pricing:grow.items.module.value", {
        amount: formatFcfa(extensions.extraModule, lng),
      }),
      isNumeric: true,
    },
    {
      id: "user",
      icon: Users,
      label: t("pricing:grow.items.user.label"),
      value: t("pricing:grow.items.user.value", {
        amount: formatFcfa(extensions.user1, lng),
      }),
      isNumeric: true,
    },
    {
      id: "users5",
      icon: Users,
      label: t("pricing:grow.items.users5.label"),
      value: t("pricing:grow.items.users5.value", {
        amount: formatFcfa(extensions.users5, lng),
      }),
      isNumeric: true,
    },
    {
      id: "users10",
      icon: Users,
      label: t("pricing:grow.items.users10.label"),
      value: t("pricing:grow.items.users10.value", {
        amount: formatFcfa(extensions.users10, lng),
      }),
      isNumeric: true,
    },
    {
      id: "entity",
      icon: Building2,
      label: t("pricing:grow.items.entity.label"),
      value: t("pricing:grow.items.entity.value", {
        amount: formatFcfa(extensions.legalEntity, lng),
      }),
      isNumeric: true,
    },
    {
      id: "pack",
      icon: Sparkles,
      label: t("pricing:grow.items.pack.label"),
      value: t("pricing:grow.items.pack.value", {
        amount: formatFcfa(extensions.industryPack, lng),
      }),
      isNumeric: true,
    },
    {
      id: "storage",
      icon: HardDrive,
      label: t("pricing:grow.items.storage.label"),
      value: t("pricing:grow.items.storage.value"),
      isNumeric: false,
    },
    {
      id: "addons",
      icon: Layers,
      label: t("pricing:grow.items.addons.label"),
      value: t("pricing:grow.items.addons.value"),
      isNumeric: false,
    },
  ];

  // Calculations for visual card and examples
  const tpeBase = plans.start?.monthly ?? 49000;
  const extra1Mod = extraModulesCost("start", 7);
  const tpeTotal7 = composeMonthly("start", { modules: 7 });
  const businessTotal9 = composeMonthly("business", { modules: 9 });

  const examplesHead = [
    t("pricing:examples.head.profile"),
    t("pricing:examples.head.composition"),
    t("pricing:examples.head.total"),
  ];

  const examplesRows = [
    [
      t("pricing:examples.items.solo.profile"),
      t("pricing:examples.items.solo.composition"),
      formatFcfa(composeMonthly("solo"), lng),
    ],
    [
      t("pricing:examples.items.tpe.profile"),
      t("pricing:examples.items.tpe.composition"),
      formatFcfa(composeMonthly("start"), lng),
    ],
    [
      t("pricing:examples.items.sme.profile"),
      t("pricing:examples.items.sme.composition"),
      formatFcfa(composeMonthly("business", { packs5: 1 }), lng),
    ],
    [
      t("pricing:examples.items.pharmacy.profile"),
      t("pricing:examples.items.pharmacy.composition"),
      formatFcfa(composeMonthly("business", { customerPortal: true }), lng),
    ],
    [
      t("pricing:examples.items.multi.profile"),
      t("pricing:examples.items.multi.composition"),
      formatFcfa(composeMonthly("professional"), lng),
    ],
  ];

  const planTpeName = t("home:pricing.table.plans.start");

  return (
    <Section tone={tone} spacing="md" className="py-12 md:py-16">
      <Container>
        <Reveal>
          {/* Header */}
          <div className="mb-8">
            <h2
              id="extensions-heading"
              className="font-display text-2xl font-bold tracking-tight text-heading sm:text-3xl"
            >
              {t("pricing:grow.title")}
            </h2>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Left: Enhanced Extensions Table Card (7 cols on lg) */}
            <div className="overflow-hidden rounded-2xl border border-line bg-surface-raised shadow-xs lg:col-span-7">
              <div className="flex items-center justify-between border-b border-line bg-surface-muted/50 px-5 py-3.5 text-xs font-semibold tracking-wider text-fg-muted uppercase">
                <span>{t("pricing:grow.head.extension")}</span>
                <span>{t("pricing:grow.head.monthly")}</span>
              </div>

              <ul aria-labelledby="extensions-heading" className="divide-y divide-line/60 text-sm">
                {extensionItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-surface-tint/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-tint text-accent">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className="truncate font-medium text-heading">{item.label}</span>
                      </div>
                      <span
                        className={
                          item.isNumeric
                            ? "shrink-0 text-right text-xs font-semibold text-heading tabular-nums sm:text-sm"
                            : "max-w-[14rem] shrink-0 text-right text-xs text-fg-muted"
                        }
                      >
                        {item.value}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {/* Note under extension table */}
              <div className="border-t border-line bg-surface-muted/30 px-5 py-3 text-xs text-fg-muted">
                {t("pricing:grow.professionalNote")}
              </div>
            </div>

            {/* Right: Dynamic Calculation & Transparency Showcase (5 cols on lg) */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              {/* Interactive / Visual Math Card */}
              <div className="relative overflow-hidden rounded-2xl border border-line bg-surface-raised p-6 shadow-xs">
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent-soft text-accent">
                    <Calculator className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <Badge className="border border-accent/20 bg-surface-tint text-xs font-semibold text-accent">
                    {t("pricing:grow.head.extension")}
                  </Badge>
                </div>

                <h3 className="font-display text-lg font-bold text-heading">
                  {planTpeName} + 1 {t("home:pricing.table.rows.modules")}
                </h3>

                {/* Math breakdown pills */}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <div className="rounded-lg border border-line bg-surface-muted/60 px-3 py-2 text-center">
                    <span className="block text-[11px] text-fg-muted">
                      {planTpeName} ({MODULES_INCLUDED.start} mod.)
                    </span>
                    <strong className="font-semibold text-heading tabular-nums">
                      {formatNumber(tpeBase, lng)}
                    </strong>
                  </div>
                  <span className="font-bold text-fg-muted">+</span>
                  <div className="rounded-lg border border-accent/30 bg-surface-tint px-3 py-2 text-center">
                    <span className="block text-[11px] text-accent">+1 mod.</span>
                    <strong className="font-semibold text-accent tabular-nums">
                      {formatNumber(extra1Mod, lng)}
                    </strong>
                  </div>
                  <span className="font-bold text-fg-muted">=</span>
                  <div className="rounded-lg border-2 border-accent bg-accent/10 px-3.5 py-2 text-center">
                    <span className="block text-[11px] font-medium text-heading">Total / mo</span>
                    <strong className="text-sm font-bold text-accent tabular-nums sm:text-base whitespace-nowrap">
                      {formatFcfa(tpeTotal7, lng)}
                    </strong>
                  </div>
                </div>

                {/* Explanations */}
                <div className="mt-5 space-y-2 text-xs leading-relaxed text-fg-muted sm:text-sm">
                  <p>
                    {t("pricing:grow.example1", {
                      base: formatNumber(tpeBase, lng),
                      extra: formatNumber(extra1Mod, lng),
                      total: formatFcfa(tpeTotal7, lng),
                    })}
                  </p>
                  <p>
                    {t("pricing:grow.example2", {
                      total: formatFcfa(businessTotal9, lng),
                    })}
                  </p>
                  <p>{t("pricing:grow.usersRule")}</p>
                </div>
              </div>

              {/* Legal Note */}
              <div className="flex items-start gap-3 rounded-xl border border-line/70 bg-surface-muted/40 p-4 text-xs text-fg-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <p className="leading-relaxed">{t("home:pricing.legal")}</p>
              </div>
            </div>
          </div>

          {/* 7.7 Examples of pricing composition */}
          <div className="mt-14">
            <div className="mb-6">
              <h3
                id="examples-heading"
                className="font-display text-xl font-bold tracking-tight text-heading sm:text-2xl"
              >
                {t("pricing:examples.title")}
              </h3>
            </div>

            <DataTable
              labelledBy="examples-heading"
              head={examplesHead}
              rows={examplesRows}
              minWidth="min-w-[36rem]"
            />
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
