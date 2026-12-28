"use client";

import { useState } from "react";

import { cx } from "@/cms/client";
import { useTranslations } from "@/i18n/I18nProvider";

import { CurrencySwitcher } from "./CurrencySwitcher";
import { LanguageSwitcher } from "./LanguageSwitcher";

const MESSAGE_KEYS = [
  "layout.announcements.newSeason",
  "layout.announcements.freeReturns",
  "layout.announcements.giftWrapping",
] as const;

const MICRO_LABEL_CLASS =
  "text-[0.6875rem] font-medium tracking-[0.14em] uppercase";

export function MetaNavigation() {
  const t = useTranslations();
  const [paused, setPaused] = useState(false);
  const messages = MESSAGE_KEYS.map((key) => t(key));

  const copy = (hidden: boolean) => (
    <ul
      aria-label={hidden ? undefined : t("layout.announcements.label")}
      aria-hidden={hidden || undefined}
      className={cx(
        "flex shrink-0 items-center",
        hidden && "motion-reduce:hidden",
      )}
    >
      {messages.map((message, index) => (
        <li
          key={message}
          className={cx(
            "flex items-center gap-10 pr-10 whitespace-nowrap before:size-1 before:rounded-full before:bg-shell-accent",
            index > 0 && "motion-reduce:max-md:hidden",
          )}
        >
          {message}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="group bg-shell-ink text-shell-on-ink">
      <div className="mx-auto flex w-full max-w-screen-2xl items-center gap-4 px-4 md:px-8">
        <div className="min-w-0 flex-1 overflow-hidden py-2.5 [mask-image:linear-gradient(to_right,transparent,black_2.5rem,black_calc(100%-2.5rem),transparent)]">
          <div
            className={cx(
              "flex w-max motion-safe:animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]",
              MICRO_LABEL_CLASS,
              paused && "[animation-play-state:paused]",
            )}
          >
            {copy(false)}
            {copy(true)}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-pressed={paused}
            className={cx(
              "rounded-sm px-1 py-1 text-shell-on-ink-muted transition-colors hover:text-shell-on-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shell-accent aria-pressed:text-shell-on-ink aria-pressed:underline aria-pressed:underline-offset-4 motion-reduce:hidden",
              MICRO_LABEL_CLASS,
            )}
            onClick={() => setPaused((value) => !value)}
          >
            {t("layout.announcements.pause")}
          </button>
          <CurrencySwitcher />
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
