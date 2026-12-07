"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";

import { cx } from "../../helpers/cx";
import { ChevronDownIcon } from "../icons";
import { useClickOutside } from "./useClickOutside";

export type SwFilterDropdownProps = {
  label: string;
  isActive?: boolean;
  children?: ReactNode;
};

export function SwFilterDropdown({
  label,
  isActive = false,
  children,
}: SwFilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownElement = useRef<HTMLDivElement>(null);

  useClickOutside(dropdownElement, () => setIsOpen(false), isOpen);

  return (
    <div ref={dropdownElement} className="relative">
      <button
        type="button"
        className={cx(
          "min-h-10 rounded-full border px-4 inline-flex items-center gap-1.5 text-[0.6875rem] font-medium uppercase tracking-[0.14em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus",
          isActive
            ? "border-shell-ink bg-shell-ink text-shell-on-ink"
            : "border-outline-outline-variant text-surface-on-surface hover:border-surface-on-surface",
        )}
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {label}
        <ChevronDownIcon
          className={cx(
            "size-3.5 motion-safe:transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <div
          className="absolute top-full left-0 mt-2 min-w-64 bg-surface-surface rounded-sm border border-outline-outline-variant z-50 p-5"
          role="menu"
        >
          {children}
        </div>
      )}
    </div>
  );
}
