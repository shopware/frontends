"use client";

import type { CSSProperties } from "react";

import { cx } from "../../helpers/cx";
import { withTranslationDefaults } from "../../translations";
import type { CmsTranslations } from "../../translations";
import { CloseIcon, SpinnerIcon } from "../icons";
import type { ListingFilter, ListingSortOption } from "./listingFilterTypes";
import { SwFilterDropdown } from "./SwFilterDropdown";
import {
  SwProductListingFilter,
  getFilterLabel,
} from "./SwProductListingFilter";
import { SwSortDropdown } from "./SwSortDropdown";
import { useListingFilters } from "./useListingFilters";

export type SwProductListingFiltersHorizontalProps = {
  filters: ListingFilter[];
  sortOptions?: ListingSortOption[];
  currentSort?: string;
  isProductSearch?: boolean;
  rootCategoryId?: string;
  translations?: CmsTranslations;
  className?: string;
  style?: CSSProperties;
};

const defaultTranslations = {
  listing: {
    filters: "Filters",
    sort: "Sort",
    resetFilters: "Reset filters",
    loading: "Loading",
  },
};

export function SwProductListingFiltersHorizontal({
  filters,
  sortOptions = [],
  currentSort = "",
  isProductSearch = false,
  rootCategoryId,
  translations,
  className,
  style,
}: SwProductListingFiltersHorizontalProps) {
  const t = withTranslationDefaults(translations, defaultTranslations);
  const {
    selectedFilters,
    visibleFilters,
    showResetFiltersButton,
    currentSortingOrder,
    handleFilterChange,
    handleSortChange,
    invokeCleanFilters,
    isPending,
  } = useListingFilters({ filters, isProductSearch, currentSort });

  const hasActiveFilter = (filter: ListingFilter) => {
    if (filter.code === "manufacturer") {
      return selectedFilters.manufacturer.length > 0;
    }
    if (filter.code === "categories") {
      return selectedFilters.categories.length > 0;
    }
    if (filter.code === "price") {
      return (
        selectedFilters["min-price"] !== undefined ||
        selectedFilters["max-price"] !== undefined
      );
    }
    if (filter.code === "rating") {
      return selectedFilters.rating !== undefined;
    }
    if (filter.code === "shipping-free") {
      return selectedFilters["shipping-free"] !== undefined;
    }
    return (
      filter.options?.some((option) =>
        selectedFilters.properties.includes(option.id),
      ) ?? false
    );
  };

  return (
    <div className={cx(className) || undefined} style={style}>
      <div className="flex flex-wrap items-center justify-start gap-2 z-10">
        {visibleFilters.map((filter) => (
          <SwFilterDropdown
            key={filter.id ?? filter.code}
            label={getFilterLabel(filter, translations)}
            isActive={hasActiveFilter(filter)}
          >
            <SwProductListingFilter
              filter={filter}
              displayMode="dropdown"
              selectedManufacturer={selectedFilters.manufacturer}
              selectedProperties={selectedFilters.properties}
              selectedCategories={selectedFilters.categories}
              selectedMinPrice={selectedFilters["min-price"]}
              selectedMaxPrice={selectedFilters["max-price"]}
              selectedRating={selectedFilters.rating}
              selectedShippingFree={selectedFilters["shipping-free"]}
              rootCategoryId={rootCategoryId}
              translations={translations}
              onFilterChange={handleFilterChange}
            />
          </SwFilterDropdown>
        ))}

        <SwSortDropdown
          sortOptions={sortOptions}
          currentSort={currentSortingOrder}
          label={t.listing.sort}
          onSortChange={handleSortChange}
        />

        {showResetFiltersButton && (
          <button
            type="button"
            onClick={invokeCleanFilters}
            className="inline-flex items-center gap-2 px-2 min-h-10 text-surface-on-surface text-[0.6875rem] font-medium uppercase tracking-[0.14em] underline underline-offset-4 decoration-outline-outline hover:decoration-surface-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
          >
            {t.listing.resetFilters}
            <CloseIcon className="size-3" />
          </button>
        )}

        {isPending && (
          <output data-testid="loading" className="inline-flex items-center">
            <SpinnerIcon
              className="size-4 motion-safe:animate-spin text-surface-on-surface"
              aria-label={t.listing.loading}
            />
          </output>
        )}
      </div>
    </div>
  );
}
