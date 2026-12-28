"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { cx } from "../../helpers/cx";
import { withTranslationDefaults } from "../../translations";
import type { CmsTranslations } from "../../translations";
import { CloseIcon, FilterIcon, SpinnerIcon } from "../icons";
import type { ListingFilter, ListingSortOption } from "./listingFilterTypes";
import { SwFilterChips } from "./SwFilterChips";
import { SwProductListingFilter } from "./SwProductListingFilter";
import { SwSortDropdown } from "./SwSortDropdown";
import { useListingFilters } from "./useListingFilters";

export type SwProductListingFiltersProps = {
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
    showResults: "Show results",
    closeFilters: "Close filters",
    loading: "Loading",
  },
};

export function SwProductListingFilters({
  filters,
  sortOptions = [],
  currentSort = "",
  isProductSearch = false,
  rootCategoryId,
  translations,
  className,
  style,
}: SwProductListingFiltersProps) {
  const t = withTranslationDefaults(translations, defaultTranslations);
  const {
    selectedFilters,
    visibleFilters,
    showResetFiltersButton,
    currentSortingOrder,
    handleFilterChange,
    handleRemoveFilterChip,
    handleSortChange,
    invokeCleanFilters,
    isPending,
  } = useListingFilters({ filters, isProductSearch, currentSort });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerId = useId();
  const drawerTitleId = useId();

  const closeDrawer = useCallback(() => {
    drawerRef.current?.close();
    setDrawerOpen(false);
    openButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const drawer = drawerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawer?.showModal();
    closeButtonRef.current?.focus();
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) closeDrawer();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      document.body.style.overflow = previousOverflow;
      drawer?.close();
      setDrawerOpen(false);
    };
  }, [drawerOpen, closeDrawer]);

  const filterList = (
    <div className="self-stretch flex flex-col justify-start items-stretch border-t border-outline-outline-variant">
      {visibleFilters.map((filter) => (
        <SwProductListingFilter
          key={filter.id ?? filter.code}
          filter={filter}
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
          className="w-full"
        />
      ))}
      {showResetFiltersButton && (
        <div className="w-full pt-6">
          <button
            type="button"
            onClick={invokeCleanFilters}
            className="inline-flex items-center gap-2 text-surface-on-surface text-[0.6875rem] font-medium uppercase tracking-[0.14em] underline underline-offset-4 decoration-outline-outline hover:decoration-surface-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
          >
            {t.listing.resetFilters}
            <CloseIcon className="size-3" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className={cx(className) || undefined} style={style}>
      <SwFilterChips
        filters={selectedFilters}
        availableFilters={visibleFilters}
        translations={translations}
        onRemove={handleRemoveFilterChip}
      />

      <div className="flex flex-row items-center justify-between gap-4 w-full pb-4">
        <div className="flex-1 text-surface-on-surface text-[0.6875rem] font-medium uppercase tracking-[0.14em] max-lg:hidden">
          {t.listing.filters}
        </div>
        <div className="flex-1 lg:hidden">
          <button
            ref={openButtonRef}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            aria-controls={drawerOpen ? drawerId : undefined}
            onClick={() => setDrawerOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-outline-outline px-5 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-surface-on-surface transition-colors hover:border-surface-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
          >
            <FilterIcon className="size-4" />
            {t.listing.filters}
          </button>
        </div>
        {isPending && (
          <output data-testid="loading" className="inline-flex items-center">
            <SpinnerIcon
              className="size-4 motion-safe:animate-spin text-surface-on-surface"
              aria-label={t.listing.loading}
            />
          </output>
        )}
        <SwSortDropdown
          sortOptions={sortOptions}
          currentSort={currentSortingOrder}
          label={t.listing.sort}
          onSortChange={handleSortChange}
        />
      </div>

      <div className="self-stretch max-lg:hidden">{filterList}</div>

      {drawerOpen ? (
        <dialog
          ref={drawerRef}
          id={drawerId}
          aria-labelledby={drawerTitleId}
          className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 lg:hidden"
          onCancel={(event) => {
            event.preventDefault();
            closeDrawer();
          }}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label={t.listing.closeFilters}
            className="fixed inset-0 cursor-default bg-overlay-dark-high"
            onClick={closeDrawer}
          />
          <div className="fixed top-0 left-0 flex h-dvh w-screen max-w-md flex-col bg-surface-surface text-surface-on-surface">
            <div className="flex items-center justify-between gap-4 px-5 pt-6 pb-4">
              <h2
                id={drawerTitleId}
                className="font-serif text-4xl leading-[0.95] tracking-[-0.01em]"
              >
                {t.listing.filters}
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                className="-mr-2 inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-surface-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
              >
                <span className="sr-only">{t.listing.closeFilters}</span>
                <CloseIcon className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
              {filterList}
            </div>
            <div className="border-t border-outline-outline-variant p-5">
              <button
                type="button"
                onClick={closeDrawer}
                aria-busy={isPending || undefined}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-shell-ink px-4 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-shell-on-ink transition-colors hover:bg-shell-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
              >
                {isPending ? (
                  <SpinnerIcon className="size-4 motion-safe:animate-spin" />
                ) : null}
                {t.listing.showResults}
              </button>
            </div>
          </div>
        </dialog>
      ) : null}
    </div>
  );
}
