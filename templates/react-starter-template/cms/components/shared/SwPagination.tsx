"use client";

import type { CSSProperties } from "react";

import { cx } from "../../helpers/cx";
import { withTranslationDefaults } from "../../translations";
import type { CmsTranslations } from "../../translations";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";

export type SwPaginationProps = {
  total: number;
  current: number;
  onChangePage: (page: number) => void;
  translations?: CmsTranslations;
  className?: string;
  style?: CSSProperties;
};

const translationDefaults = {
  listing: {
    previous: "Previous",
    next: "Next",
  },
};

const FOCUS_CLASS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus";

const PAGE_BUTTON_CLASS = `inline-flex items-center justify-center min-w-10 h-10 px-2 text-sm tabular-nums text-surface-on-surface-variant underline-offset-[6px] hover:text-surface-on-surface hover:underline transition-colors ${FOCUS_CLASS}`;

const ARROW_BUTTON_CLASS = `inline-flex items-center justify-center size-10 text-surface-on-surface hover:text-surface-on-surface-variant transition-colors ${FOCUS_CLASS}`;

const ELLIPSIS_CLASS =
  "inline-flex items-center justify-center h-10 px-1 text-sm text-surface-on-surface-variant";

export function SwPagination({
  total,
  current,
  onChangePage,
  translations,
  className,
  style,
}: SwPaginationProps) {
  const t = withTranslationDefaults(translations, translationDefaults);

  return (
    <nav
      className={cx("inline-flex items-center gap-1", className)}
      style={style}
      aria-label="Pagination"
    >
      {current - 1 >= 2 && (
        <button
          type="button"
          className={ARROW_BUTTON_CLASS}
          data-testid="listing-pagination-previous-button"
          onClick={() => onChangePage(current - 1)}
        >
          <span className="sr-only">{t.listing.previous}</span>
          <ChevronLeftIcon className="size-4" />
        </button>
      )}
      {current > 2 && (
        <button
          type="button"
          className={PAGE_BUTTON_CLASS}
          data-testid="listing-pagination-page-button"
          data-page={1}
          onClick={() => onChangePage(1)}
        >
          <span className="sr-only">Page </span>1
        </button>
      )}
      {current - 1 > 2 && <span className={ELLIPSIS_CLASS}>...</span>}
      {current > 1 && (
        <button
          type="button"
          className={PAGE_BUTTON_CLASS}
          data-testid="listing-pagination-page-button"
          data-page={current - 1}
          onClick={() => onChangePage(current - 1)}
        >
          <span className="sr-only">Page </span>
          {current - 1}
        </button>
      )}
      <button
        type="button"
        aria-current="page"
        data-testid="listing-pagination-page-button"
        data-page={current}
        className={`inline-flex items-center justify-center min-w-10 h-10 px-2 text-sm font-medium tabular-nums text-surface-on-surface underline decoration-1 underline-offset-[6px] ${FOCUS_CLASS}`}
      >
        <span className="sr-only">Page </span>
        {current}
      </button>
      {current < total && (
        <button
          type="button"
          className={PAGE_BUTTON_CLASS}
          data-testid="listing-pagination-page-button"
          data-page={current + 1}
          onClick={() => onChangePage(current + 1)}
        >
          <span className="sr-only">Page </span>
          {current + 1}
        </button>
      )}
      {total - current > 2 && <span className={ELLIPSIS_CLASS}>...</span>}
      {total - current > 1 && (
        <button
          type="button"
          className={PAGE_BUTTON_CLASS}
          data-testid="listing-pagination-page-button"
          data-page={total}
          onClick={() => onChangePage(total)}
        >
          {total}
        </button>
      )}
      {total > current + 1 && (
        <button
          type="button"
          className={ARROW_BUTTON_CLASS}
          data-testid="listing-pagination-next-button"
          onClick={() => onChangePage(current + 1)}
        >
          <span className="sr-only">{t.listing.next}</span>
          <ChevronRightIcon className="size-4" />
        </button>
      )}
    </nav>
  );
}
