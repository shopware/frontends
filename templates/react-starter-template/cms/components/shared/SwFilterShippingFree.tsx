"use client";

import { withTranslationDefaults } from "../../translations";
import type { CmsTranslations } from "../../translations";
import { SwitchButton } from "../ui/SwitchButton";
import type {
  ListingFilter,
  ListingFilterChangeEvent,
  ListingFilterDisplayMode,
} from "./listingFilterTypes";
import { SwFilterAccordion } from "./SwFilterAccordion";

export type SwFilterShippingFreeProps = {
  filter: ListingFilter;
  selectedFilters: { "shipping-free"?: boolean };
  description?: string;
  displayMode?: ListingFilterDisplayMode;
  translations?: CmsTranslations;
  onSelectValue: (event: ListingFilterChangeEvent) => void;
};

const defaultTranslations = {
  listing: {
    freeShipping: "Free shipping",
  },
};

export function SwFilterShippingFree({
  filter,
  selectedFilters,
  description,
  displayMode = "accordion",
  translations,
  onSelectValue,
}: SwFilterShippingFreeProps) {
  const t = withTranslationDefaults(translations, defaultTranslations);

  const currentFilterData = !!selectedFilters["shipping-free"];

  const handleRadioUpdate = (value: boolean) => {
    onSelectValue({ code: filter.code, value: !!value });
  };

  return (
    <SwFilterAccordion
      label={filter.label}
      displayMode={displayMode}
      panelClassName="self-stretch"
    >
      <SwitchButton
        checked={currentFilterData}
        onChange={handleRadioUpdate}
        name={filter.code}
        ariaLabel={t.listing.freeShipping}
        label={t.listing.freeShipping}
        description={description}
      />
    </SwFilterAccordion>
  );
}
