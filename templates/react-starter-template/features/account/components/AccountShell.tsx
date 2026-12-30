"use client";

import type { ReactNode } from "react";

import { CustomerProvider } from "@/features/account/customer/CustomerProvider";
import { useTranslations } from "@/i18n/I18nProvider";

import { AccountGuard } from "./AccountGuard";
import { AccountMenuList } from "./AccountMenuList";

export function AccountShell({ children }: { children: ReactNode }) {
  const t = useTranslations();
  return (
    <div className="container mx-auto mt-10 flex w-full max-w-screen-2xl items-start gap-12 px-4 md:mt-20 md:px-8 lg:gap-24">
      <nav
        aria-label={t("layout.ariaLabels.accountNavigation")}
        className="hidden w-52 shrink-0 flex-col gap-6 border-r border-shell-line pr-8 text-nowrap md:flex"
      >
        <h2 className="font-serif text-2xl leading-none text-shell-ink">
          {t("account.menu.header")}
        </h2>
        <AccountMenuList />
      </nav>
      <div className="w-full min-w-0">
        <AccountGuard>
          <CustomerProvider>{children}</CustomerProvider>
        </AccountGuard>
      </div>
    </div>
  );
}
