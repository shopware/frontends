"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { LocaleLink } from "@/components/LocaleLink";
import { useTranslations } from "@/i18n/I18nProvider";

import { ACCOUNT_MENU_LINKS, isCurrentAccountPage } from "./accountMenuLinks";
import { useAccountLogout } from "./useAccountLogout";

const ITEM_CLASS =
  "inline-block py-2 text-left text-[0.6875rem] font-medium tracking-[0.14em] uppercase decoration-1 underline-offset-[6px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shell-accent-strong";

const LINK_CLASS = `${ITEM_CLASS} text-surface-on-surface-variant hover:text-surface-on-surface hover:underline`;

const CURRENT_LINK_CLASS = `${ITEM_CLASS} text-surface-on-surface underline`;

export function AccountMenuList() {
  return (
    <Suspense fallback={<AccountMenuItems pathname={null} />}>
      <CurrentAccountMenuItems />
    </Suspense>
  );
}

function CurrentAccountMenuItems() {
  const pathname = usePathname();
  return <AccountMenuItems pathname={pathname} />;
}

function AccountMenuItems({ pathname }: { pathname: string | null }) {
  const { pending, logout } = useAccountLogout();
  const t = useTranslations();

  return (
    <ul className="flex flex-col gap-1">
      {ACCOUNT_MENU_LINKS.map(({ href, labelKey }) => {
        const current = isCurrentAccountPage(pathname, href);
        return (
          <li key={href}>
            <LocaleLink
              href={href}
              className={current ? CURRENT_LINK_CLASS : LINK_CLASS}
              aria-current={current ? "page" : undefined}
            >
              {t(labelKey)}
            </LocaleLink>
          </li>
        );
      })}
      <li className="mt-4 border-t border-shell-line pt-4">
        <button
          type="button"
          aria-busy={pending}
          aria-disabled={pending || undefined}
          className={`${ITEM_CLASS} bg-transparent text-shell-accent-strong hover:underline aria-disabled:cursor-not-allowed aria-disabled:opacity-50`}
          onClick={() => {
            void logout();
          }}
        >
          {t("account.menu.logout")}
        </button>
      </li>
    </ul>
  );
}
