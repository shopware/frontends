import { connection } from "next/server";
import { Suspense } from "react";

import { LocaleLink } from "@/components/LocaleLink";
import { Wordmark } from "@/components/Wordmark";
import { buildNavigationTree } from "@/features/navigation/navigationTree";
import type { Locale } from "@/i18n/config";
import { getTranslator } from "@/i18n/server";
import { resolveContentLanguage } from "@/platform/shopware/reads/languages";
import { readNavigation } from "@/platform/shopware/reads/navigation";

import { FooterColumns } from "./FooterColumns";
import { NewsletterBox } from "./NewsletterBox";

export type FooterProps = { locale: Locale };

async function FooterNavigation({ locale }: FooterProps) {
  await connection();

  const { languageId, contentLang } = await resolveContentLanguage(locale);
  const categories = await readNavigation(
    "footer-navigation",
    1,
    languageId,
  ).catch((error: unknown) => {
    console.error("[Footer] reading the footer navigation failed", error);
    return [];
  });

  return (
    <FooterColumns
      tree={buildNavigationTree(categories, locale, contentLang)}
    />
  );
}

export function Footer({ locale }: FooterProps) {
  const t = getTranslator(locale);
  return (
    <footer className="bg-shell-ink text-shell-on-ink">
      <div className="bg-shell-sand text-shell-ink">
        <div className="mx-auto w-full max-w-screen-2xl px-4 py-16 md:px-8 md:py-28">
          <NewsletterBox />
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-screen-2xl gap-12 px-4 pt-16 pb-20 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] md:gap-16 md:px-8 md:pt-24 md:pb-28">
        <div>
          <LocaleLink
            href="/"
            className="inline-block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-shell-accent"
          >
            <Wordmark
              name={t("layout.footer.wordmark")}
              className="text-[1.75rem] text-shell-on-ink"
            />
          </LocaleLink>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          <Suspense fallback={null}>
            <FooterNavigation locale={locale} />
          </Suspense>
        </div>
      </div>
      <div className="border-t border-shell-on-ink/15">
        <div className="mx-auto w-full max-w-screen-2xl px-4 py-6 md:px-8">
          <p className="text-[0.6875rem] font-medium tracking-[0.14em] text-shell-on-ink-muted uppercase">
            {t("layout.footer.builtWith")}
          </p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-screen-2xl overflow-x-clip px-4 pb-4 md:px-8">
        <p
          aria-hidden="true"
          className="font-serif text-[clamp(4rem,28vw,29rem)] leading-[0.8] tracking-[-0.03em] whitespace-nowrap text-shell-on-ink select-none"
        >
          {t("layout.footer.wordmark")}
        </p>
      </div>
    </footer>
  );
}
