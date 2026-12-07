"use client";

import { cx } from "@/cms/client";
import { LocaleLink } from "@/components/LocaleLink";
import { SHELL_BUTTON_PRIMARY_CLASS } from "@/features/layout/shellButton";
import { useTranslations } from "@/i18n/I18nProvider";

export function NotFoundContent() {
  const t = useTranslations();
  const message = t("errors.message-404");
  return (
    <div
      className="mx-auto grid w-full max-w-screen-2xl gap-10 px-4 py-20 md:px-8 md:py-32 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end lg:gap-16"
      data-testid="error-page"
    >
      <title>{message}</title>
      <h1 className="font-serif text-[clamp(9rem,45vw,24rem)] leading-[0.8] tracking-[-0.04em] text-surface-on-surface motion-safe:animate-rise">
        404
      </h1>
      <div className="flex flex-col items-start gap-6 border-t border-shell-line pt-8 lg:pb-6">
        <p className="text-[0.6875rem] font-medium tracking-[0.14em] text-surface-on-surface-variant uppercase">
          {t("layout.notFound.kicker")}
        </p>
        <h2 className="font-serif text-4xl leading-[1.05] tracking-[-0.01em] text-surface-on-surface md:text-5xl">
          {message}
        </h2>
        <p className="max-w-md text-surface-on-surface-variant">
          {t("layout.notFound.description")}
        </p>
        <LocaleLink
          href="/"
          data-testid="error-page-home-button"
          className={cx(
            SHELL_BUTTON_PRIMARY_CLASS,
            "mt-2 inline-flex items-center justify-center px-8 py-3.5 text-[0.6875rem] tracking-[0.14em] uppercase",
          )}
        >
          {t("layout.notFound.backToHomepage")}
        </LocaleLink>
      </div>
    </div>
  );
}
