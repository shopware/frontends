"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";

import { cx } from "../../helpers/cx";
import { ChevronDownIcon } from "../icons";
import type { ListingSortOption } from "./listingFilterTypes";
import { getNextMenuItemIndex } from "./sortMenuKeyboard";
import { useClickOutside } from "./useClickOutside";

export type SwSortDropdownProps = {
  sortOptions: ListingSortOption[];
  currentSort: string;
  label: string;
  onSortChange: (key: string) => void;
};

export function SwSortDropdown({
  sortOptions,
  currentSort,
  label,
  onSortChange,
}: SwSortDropdownProps) {
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const dropdownElement = useRef<HTMLDivElement>(null);
  const toggleElement = useRef<HTMLButtonElement>(null);
  const menuElement = useRef<HTMLDivElement>(null);
  const menuButtonId = useId();

  useClickOutside(
    dropdownElement,
    () => setIsSortMenuOpen(false),
    isSortMenuOpen,
  );

  const getMenuItems = () =>
    Array.from(
      menuElement.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitemradio"]',
      ) ?? [],
    );

  useEffect(() => {
    if (!isSortMenuOpen) return;
    menuElement.current
      ?.querySelector<HTMLButtonElement>('[role="menuitemradio"]')
      ?.focus();
  }, [isSortMenuOpen]);

  const closeMenu = () => {
    setIsSortMenuOpen(false);
    toggleElement.current?.focus();
  };

  const handleSortingClick = (
    key: string,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    onSortChange(key);
    if (event.detail === 0) {
      closeMenu();
      return;
    }
    setIsSortMenuOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      if (!isSortMenuOpen) return;
      event.preventDefault();
      closeMenu();
      return;
    }
    if (event.key === "Tab") {
      setIsSortMenuOpen(false);
      return;
    }
    const items = getMenuItems();
    const currentIndex = items.findIndex(
      (item) => item === document.activeElement,
    );
    const nextIndex = getNextMenuItemIndex(
      event.key,
      currentIndex,
      items.length,
    );
    if (nextIndex === undefined) return;
    event.preventDefault();
    if (!isSortMenuOpen) {
      setIsSortMenuOpen(true);
      return;
    }
    items[nextIndex]?.focus();
  };

  return (
    <div ref={dropdownElement} className="flex items-center">
      <div className="relative inline-block text-left">
        <button
          ref={toggleElement}
          type="button"
          onClick={() => setIsSortMenuOpen((open) => !open)}
          onKeyDown={handleKeyDown}
          id={menuButtonId}
          aria-expanded={isSortMenuOpen}
          aria-haspopup="true"
          data-testid="listing-sort-button"
          className="inline-flex min-h-11 items-center gap-1.5 bg-transparent text-surface-on-surface text-[0.6875rem] font-medium uppercase tracking-[0.14em] transition-colors hover:text-surface-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
        >
          {label}
          <ChevronDownIcon
            className={cx(
              "size-3.5 motion-safe:transition-transform",
              isSortMenuOpen && "rotate-180",
            )}
          />
        </button>
        <div
          ref={menuElement}
          className={cx(
            isSortMenuOpen ? "absolute" : "hidden",
            "origin-top-right right-0 mt-1 w-56 rounded-sm bg-surface-surface border border-outline-outline-variant focus:outline-hidden z-50",
          )}
          role="menu"
          aria-orientation="vertical"
          aria-labelledby={menuButtonId}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
        >
          <div className="py-2" role="none">
            {sortOptions.map((sorting) => (
              <button
                key={sorting.key}
                type="button"
                onClick={(event) => handleSortingClick(sorting.key, event)}
                className={cx(
                  sorting.key === currentSort
                    ? "text-surface-on-surface underline underline-offset-4"
                    : "text-surface-on-surface-variant",
                  "block w-full text-left px-5 py-2.5 text-sm bg-transparent hover:text-surface-on-surface hover:bg-surface-surface-container-low focus:bg-surface-surface-container-low focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-outline-outline-focus",
                )}
                role="menuitemradio"
                aria-checked={sorting.key === currentSort}
                tabIndex={-1}
                data-testid="listing-sort-option"
                data-sort-key={sorting.key}
                data-selected={sorting.key === currentSort}
              >
                {sorting.translated?.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
