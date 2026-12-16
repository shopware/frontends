"use client";

import { withTranslationDefaults } from "../../translations";
import type { CmsTranslations } from "../../translations";
import { CloseIcon } from "../icons";
import type { ListingFilter, ListingFilterChip } from "./listingFilterTypes";

export type SwFilterChipsState = {
  manufacturer: string[];
  properties: string[];
  categories?: string[];
  "min-price"?: number;
  "max-price"?: number;
  rating?: number;
  "shipping-free"?: boolean;
};

export type SwFilterChipsProps = {
  filters: SwFilterChipsState;
  availableFilters: ListingFilter[];
  translations?: CmsTranslations;
  onRemove: (chip: ListingFilterChip) => void;
};

const defaultTranslations = {
  listing: {
    freeShipping: "Free shipping",
    filterLabels: { price: "Price", rating: "Rating" },
  },
};

type ChipLabels = typeof defaultTranslations;

const getTranslatedName = (
  item: { translated?: { name?: string }; name?: string } | undefined,
): string | null => item?.translated?.name || item?.name || null;

function getActiveChips(
  filters: SwFilterChipsState,
  availableFilters: ListingFilter[],
  t: ChipLabels,
): ListingFilterChip[] {
  const chips: ListingFilterChip[] = [];

  for (const propertyId of filters.properties) {
    for (const filter of availableFilters) {
      if ("options" in filter && filter.options) {
        const option = filter.options.find((entry) => entry.id === propertyId);
        const name = getTranslatedName(option);
        if (name) {
          chips.push({ label: name, code: "properties", value: propertyId });
          break;
        }
      }
    }
  }

  const manufacturerFilter = availableFilters.find(
    (filter) => filter.code === "manufacturer",
  );
  if (manufacturerFilter?.entities) {
    for (const manufacturerId of filters.manufacturer) {
      const entity = manufacturerFilter.entities.find(
        (entry) => entry.id === manufacturerId,
      );
      const name = getTranslatedName(entity);
      if (name) {
        chips.push({
          label: name,
          code: "manufacturer",
          value: manufacturerId,
        });
      }
    }
  }

  const categoryFilter = availableFilters.find(
    (filter) => filter.code === "categories",
  );
  if (categoryFilter?.entities) {
    for (const categoryId of filters.categories ?? []) {
      const entity = categoryFilter.entities.find(
        (entry) => entry.id === categoryId,
      );
      const name = getTranslatedName(entity);
      if (name) {
        chips.push({ label: name, code: "categories", value: categoryId });
      }
    }
  }

  if (filters["min-price"] || filters["max-price"]) {
    const min = filters["min-price"] || 0;
    const max = filters["max-price"] || "∞";
    chips.push({
      label: `${t.listing.filterLabels.price}: ${min} - ${max}`,
      code: "price",
      value: "price-range",
    });
  }

  if (filters.rating) {
    chips.push({
      label: `${t.listing.filterLabels.rating}: ${filters.rating}★`,
      code: "rating",
      value: filters.rating,
    });
  }

  if (filters["shipping-free"]) {
    chips.push({
      label: t.listing.freeShipping,
      code: "shipping-free",
      value: "true",
    });
  }

  return chips;
}

export function SwFilterChips({
  filters,
  availableFilters,
  translations,
  onRemove,
}: SwFilterChipsProps) {
  const t = withTranslationDefaults(translations, defaultTranslations);
  const activeChips = getActiveChips(filters, availableFilters, t);
  if (activeChips.length === 0) return null;

  return (
    <div className="self-stretch flex justify-start items-center gap-2 flex-wrap mb-6">
      {activeChips.map((chip, index) => (
        <button
          key={`${chip.code}-${chip.value}-${index}`}
          type="button"
          onClick={() => onRemove(chip)}
          className="min-h-9 px-3.5 rounded-full border border-outline-outline-variant inline-flex justify-center items-center gap-2 text-surface-on-surface text-[0.8125rem] leading-none hover:border-surface-on-surface transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
        >
          <span>{chip.label}</span>
          <CloseIcon className="size-3" />
        </button>
      ))}
    </div>
  );
}
