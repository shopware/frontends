import { LocaleLink } from "@/components/LocaleLink";
import { Wordmark } from "@/components/Wordmark";
import { MetaNavigation } from "@/features/layout/components/MetaNavigation";
import type { Locale } from "@/i18n/config";
import { getTranslator } from "@/i18n/server";

export type CheckoutHeaderProps = { locale: Locale };

export function CheckoutHeader({ locale }: CheckoutHeaderProps) {
  const t = getTranslator(locale);
  return (
    <header className="border-b border-shell-line bg-surface-surface">
      <MetaNavigation />
      <div className="mx-auto flex w-full max-w-screen-2xl items-center justify-between gap-4 px-4 py-5 md:px-8">
        <LocaleLink
          href="/"
          className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-shell-ink"
        >
          <Wordmark
            name={t("layout.footer.wordmark")}
            className="text-[1.375rem] text-shell-ink sm:text-[1.625rem]"
          />
        </LocaleLink>
        <LocaleLink
          href="/"
          className="text-[0.6875rem] font-medium tracking-[0.14em] text-shell-ink uppercase underline decoration-1 underline-offset-[6px] transition-colors hover:text-surface-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-shell-ink"
        >
          {t("cart.continueShopping")}
        </LocaleLink>
      </div>
    </header>
  );
}
