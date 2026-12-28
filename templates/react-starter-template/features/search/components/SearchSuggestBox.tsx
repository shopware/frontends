"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { cx } from "@/cms/client";
import { LocaleLink } from "@/components/LocaleLink";
import { useTranslations } from "@/i18n/I18nProvider";

import { SUGGEST_LIMIT, searchPath } from "../searchTerm";
import type { SearchSuggestState } from "../useSearchSuggest";
import { SearchSuggestItem } from "./SearchSuggestItem";

export type SearchSuggestBoxProps = {
  id: string;
  term: string;
  state: SearchSuggestState;
  onNavigate(): void;
  onClose(): void;
};

function shownProducts(state: SearchSuggestState) {
  if (state.status === "ready") return state.result.products;
  if (state.status === "loading") return state.previous?.products ?? [];
  return [];
}

function SuggestFooter({
  term,
  state,
  onNavigate,
}: Pick<SearchSuggestBoxProps, "term" | "state" | "onNavigate">) {
  const t = useTranslations();
  if (state.status === "error") {
    return <p>{t("search.suggest.unavailable")}</p>;
  }
  if (state.status !== "ready") {
    return (
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
      />
    );
  }
  const { total } = state.result;
  if (total === 0) {
    return (
      <div data-testid="layout-search-result-box-no-result">
        {t("search.noResults")}
      </div>
    );
  }
  const label = [
    t("search.see"),
    total !== 1 ? t("search.all") : null,
    String(total),
    t("search.result", undefined, total),
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <LocaleLink
      href={searchPath(term)}
      prefetch={false}
      data-testid="layout-search-result-box-more-link"
      onClick={onNavigate}
      className="rounded-sm underline decoration-shell-ink underline-offset-4 hover:decoration-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shell-ink"
    >
      {label}
    </LocaleLink>
  );
}

export function SearchSuggestBox({
  id,
  term,
  state,
  onNavigate,
  onClose,
}: SearchSuggestBoxProps) {
  const t = useTranslations();
  const pathname = usePathname();
  const openedAt = useRef(pathname);
  const products = shownProducts(state).slice(0, SUGGEST_LIMIT);
  const loading = state.status !== "ready" && state.status !== "error";

  useEffect(() => {
    if (pathname !== openedAt.current) onClose();
  }, [pathname, onClose]);

  return (
    <div
      id={id}
      data-testid="layout-search-result-box"
      className="absolute top-full left-0 z-40 mt-3 w-full overflow-x-hidden overflow-y-auto overscroll-contain border border-shell-line border-t-shell-ink bg-surface-surface lg:max-h-[calc(100dvh_-_var(--sticky-header-height)_+_2rem)] lg:min-w-[26rem]"
    >
      {products.length > 0 ? (
        <ul
          aria-label={t("search.suggest.label")}
          inert={state.status === "loading"}
        >
          {products.map((product) => (
            <li key={product.id}>
              <SearchSuggestItem product={product} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      ) : null}
      <div
        className={cx(
          "flex h-12 items-center justify-center p-3 text-center text-[0.6875rem] font-medium tracking-[0.14em] uppercase transition-colors",
          products.length > 0 && "border-t border-shell-line",
          loading
            ? "bg-shell-sand text-surface-on-surface-variant"
            : "text-shell-ink",
        )}
      >
        <SuggestFooter term={term} state={state} onNavigate={onNavigate} />
      </div>
    </div>
  );
}
