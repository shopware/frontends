"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";

import { cx } from "../../helpers/cx";
import { ChevronDownIcon } from "../icons";
import type { ListingFilterDisplayMode } from "./listingFilterTypes";

export type SwFilterAccordionProps = {
  label: string;
  displayMode: ListingFilterDisplayMode;
  panelClassName?: string;
  children: ReactNode;
};

export function SwFilterAccordion({
  label,
  displayMode,
  panelClassName = "self-stretch flex flex-col justify-start items-start gap-3",
  children,
}: SwFilterAccordionProps) {
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const panelId = useId();
  const isAccordion = displayMode === "accordion";

  return (
    <div
      className={cx(
        "self-stretch flex flex-col justify-start items-start",
        isAccordion && "border-b border-outline-outline-variant",
        isAccordion && isFilterVisible && "pb-6",
      )}
    >
      {isAccordion && (
        <button
          type="button"
          className="self-stretch min-h-12 py-4 inline-flex justify-between items-center gap-3 cursor-pointer text-left text-surface-on-surface hover:text-surface-on-surface-variant transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
          onClick={() => setIsFilterVisible((visible) => !visible)}
          aria-expanded={isFilterVisible}
          aria-controls={panelId}
        >
          <span className="flex-1 text-[0.6875rem] font-medium uppercase tracking-[0.14em] leading-none">
            {label}
          </span>
          <ChevronDownIcon
            className={cx(
              "size-4 shrink-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-editorial",
              isFilterVisible && "rotate-180",
            )}
          />
        </button>
      )}

      {(isFilterVisible || !isAccordion) && (
        <div id={panelId} className={panelClassName}>
          {children}
        </div>
      )}
    </div>
  );
}
