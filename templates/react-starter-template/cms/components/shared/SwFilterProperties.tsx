"use client";

import { getTranslatedProperty } from "@shopware/helpers";
import { useId } from "react";

import { cx } from "../../helpers/cx";
import { Checkbox } from "../ui/Checkbox";
import type {
  ListingFilter,
  ListingFilterChangeEvent,
  ListingFilterDisplayMode,
} from "./listingFilterTypes";
import { SwFilterAccordion } from "./SwFilterAccordion";

export type SwFilterPropertiesProps = {
  filter: ListingFilter;
  selectedFilters: { manufacturer?: string[]; properties?: string[] };
  displayMode?: ListingFilterDisplayMode;
  onSelectValue: (event: ListingFilterChangeEvent) => void;
};

export function SwFilterProperties({
  filter,
  selectedFilters,
  displayMode = "accordion",
  onSelectValue,
}: SwFilterPropertiesProps) {
  const idPrefix = useId();
  const isManufacturer = filter.code === "manufacturer";

  const selectedIds = isManufacturer
    ? (selectedFilters.manufacturer ?? [])
    : (selectedFilters.properties ?? []);
  const isChecked = (id: string) => selectedIds.includes(id);

  const selectValue = (id: string) => {
    onSelectValue({
      code: isManufacturer ? "manufacturer" : "properties",
      value: id,
    });
  };

  const options = filter.options ?? filter.entities ?? [];

  return (
    <SwFilterAccordion label={filter.label} displayMode={displayMode}>
      <fieldset
        className={
          isManufacturer
            ? "self-stretch flex flex-col justify-start items-start gap-3"
            : "self-stretch flex flex-wrap justify-start items-start gap-2"
        }
      >
        <legend className="sr-only">{filter.label}</legend>
        {options.map((option) =>
          isManufacturer ? (
            <label
              key={option.id}
              htmlFor={`${idPrefix}${option.id}`}
              className="self-stretch inline-flex justify-start items-center gap-3 cursor-pointer text-sm text-surface-on-surface hover:text-surface-on-surface-variant transition-colors"
            >
              <Checkbox
                id={`${idPrefix}${option.id}`}
                checked={isChecked(option.id)}
                onChange={() => selectValue(option.id)}
              />
              <span className="flex-1 leading-snug">
                {getTranslatedProperty(option, "name")}
              </span>
            </label>
          ) : (
            <label
              key={option.id}
              htmlFor={`${idPrefix}${option.id}`}
              className={cx(
                "relative inline-flex min-h-9 items-center rounded-full border px-3.5 text-[0.8125rem] leading-none cursor-pointer transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-outline-outline-focus",
                isChecked(option.id)
                  ? "border-shell-ink bg-shell-ink text-shell-on-ink"
                  : "border-outline-outline-variant text-surface-on-surface hover:border-surface-on-surface",
              )}
            >
              <input
                id={`${idPrefix}${option.id}`}
                type="checkbox"
                className="sr-only"
                checked={isChecked(option.id)}
                onChange={() => selectValue(option.id)}
              />
              {getTranslatedProperty(option, "name")}
            </label>
          ),
        )}
      </fieldset>
    </SwFilterAccordion>
  );
}
