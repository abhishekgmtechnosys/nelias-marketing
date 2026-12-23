import { useShell } from "@/hooks/useCms";
import { navLabel, contactFields, plain } from "@/lib/cms/content";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { site } from "@/config/site";
import { toTelHref } from "@/lib/contact";

/**
 * Top utility bar visible on desktop (xl and up).
 */
export function UtilityBar() {
  const { t } = useTranslation();
  const cms = useShell();
  const contact = contactFields(cms?.shell, site);

  return (
    <div
      data-tone="inverse"
      className="hidden h-9 border-b border-white/10 bg-surface-inverse-deep text-sm xl:block"
    >
      <Container className="h-full">
        <div className="flex h-full items-center justify-between text-xs">
          {/* Left: Contact methods */}
          <div className="flex items-center gap-6">
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex min-h-9 items-center gap-2 text-fg-inverse-muted transition-colors hover:text-white hover:underline"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{contact.email}</span>
              </a>
            )}
            {contact.phone && (
              <a
                href={toTelHref(contact.phone)}
                className="inline-flex min-h-9 items-center gap-2 text-fg-inverse-muted transition-colors hover:text-white hover:underline"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{contact.phone}</span>
              </a>
            )}
          </div>

          {/* Right: Theme toggle, Language switcher, Sign up, Sign in */}
          <div className="flex items-center gap-5">
            <ThemeToggle variant="onDark" size="sm" />
            <LanguageSwitcher variant="onDark" />
            {site.signUpUrl.startsWith("/") ? (
              <Link
                to={site.signUpUrl}
                className="inline-flex min-h-9 items-center text-fg-inverse-muted transition-colors hover:text-white hover:underline"
              >
                {navLabel(cms, "header_ctas", "/sign-up", "nav-cta-sign-up") ??
                  plain(cms?.shell?.sign_up_label) ??
                  t("nav.signUp")}
              </Link>
            ) : (
              <a
                href={site.signUpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center text-fg-inverse-muted transition-colors hover:text-white hover:underline"
              >
                {navLabel(cms, "header_ctas", "/sign-up", "nav-cta-sign-up") ??
                  plain(cms?.shell?.sign_up_label) ??
                  t("nav.signUp")}
              </a>
            )}
            {site.loginUrl.startsWith("/") ? (
              <Link
                to={site.loginUrl}
                className="inline-flex min-h-9 items-center text-fg-inverse-muted transition-colors hover:text-white hover:underline"
              >
                {navLabel(cms, "header_ctas", "/sign-in", "nav-cta-sign-in") ??
                  plain(cms?.shell?.sign_in_label) ??
                  t("nav.signIn")}
              </Link>
            ) : (
              <a
                href={site.loginUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center text-fg-inverse-muted transition-colors hover:text-white hover:underline"
              >
                {navLabel(cms, "header_ctas", "/sign-in", "nav-cta-sign-in") ??
                  plain(cms?.shell?.sign_in_label) ??
                  t("nav.signIn")}
              </a>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
