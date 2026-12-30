"use client";

import { useId } from "react";
import type { CSSProperties, ChangeEvent } from "react";

import { cx } from "../../helpers/cx";
import { withTranslationDefaults } from "../../translations";
import type { CmsTranslations } from "../../translations";
import { ChevronDownIcon } from "../icons";
import { SwPagination } from "./SwPagination";

export type SwProductListingPaginationProps = {
  total: number;
  current: number;
  limit: number;
  onChangePage: (page: number) => void;
  onChangeLimit: (limit: number) => void;
  translations?: CmsTranslations;
  className?: string;
  style?: CSSProperties;
};

const LIMIT_OPTIONS = [1, 15, 30, 45];

export function limitOptions(current: number): number[] {
  return LIMIT_OPTIONS.includes(current) || current <= 0
    ? LIMIT_OPTIONS
    : [...LIMIT_OPTIONS, current].sort((a, b) => a - b);
}

const translationDefaults = {
  listing: {
    perPage: "Per Page:",
    product: "Product",
    products: "Products",
  },
};

export function SwProductListingPagination({
  total,
  current,
  limit,
  onChangePage,
  onChangeLimit,
  translations,
  className,
  style,
}: SwProductListingPaginationProps) {
  const t = withTranslationDefaults(translations, translationDefaults);
  const limitSelectId = useId();

  if (total <= 0) return null;

  const handleLimitChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChangeLimit(Number(event.target.value));
  };

  return (
    <div
      className={cx(
        "flex flex-col sm:flex-row items-center justify-between gap-6 mt-16 lg:mt-24 pt-8 border-t border-outline-outline-variant",
        className,
      )}
      style={style}
    >
      <div className="flex justify-center">
        <SwPagination
          total={total}
          current={current}
          translations={translations}
          onChangePage={onChangePage}
        />
      </div>

      <div className="flex justify-center items-center gap-3">
        <label
          htmlFor={limitSelectId}
          className="text-surface-on-surface-variant text-[0.6875rem] font-medium uppercase tracking-[0.14em]"
          data-testid="listing-pagination-limit-label"
        >
          {t.listing.perPage}
        </label>
        <div className="relative">
          <select
            id={limitSelectId}
            name="limitchoices"
            value={limit}
            onChange={handleLimitChange}
            className="appearance-none bg-transparent border-0 border-b border-outline-outline hover:border-surface-on-surface h-10 pl-1 pr-7 rounded-none text-sm text-surface-on-surface cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
            data-testid="listing-pagination-limit-select"
          >
            {limitOptions(limit).map((option) => (
              <option key={option} value={option}>
                {`${option} ${option === 1 ? t.listing.product : t.listing.products}`}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-1">
            <ChevronDownIcon className="size-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}
