"use client";

import Link from "next/link";

import { cx } from "../../helpers/cx";
import { ChevronDownIcon } from "../icons";
import type { CategoryNavigationItem } from "./categoryNavigation";

export type SwCategoryNavigationLinkProps = {
  navigationElement: CategoryNavigationItem;
  isActive?: boolean;
  isExpanded?: boolean;
  level?: number;
  onToggle?: () => void;
};

export function SwCategoryNavigationLink({
  navigationElement,
  isActive = false,
  isExpanded = false,
  level = 0,
  onToggle,
}: SwCategoryNavigationLinkProps) {
  const hasChildren = navigationElement.children.length > 0;
  const linkClassName = cx(
    "flex-1 py-1.5 text-sm leading-snug underline-offset-4 decoration-1 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus",
    isActive
      ? "text-surface-on-surface underline"
      : level === 0
        ? "text-surface-on-surface"
        : "text-surface-on-surface-variant hover:text-surface-on-surface",
  );
  const current = isActive ? "page" : undefined;

  const link = navigationElement.external ? (
    <a
      href={navigationElement.href}
      className={linkClassName}
      aria-current={current}
      target={navigationElement.newTab ? "_blank" : undefined}
    >
      {navigationElement.name}
    </a>
  ) : (
    <Link
      href={navigationElement.href}
      className={linkClassName}
      aria-current={current}
    >
      {navigationElement.name}
    </Link>
  );

  const toggle = hasChildren ? (
    <button
      type="button"
      onClick={onToggle}
      className="size-8 -mr-2 flex items-center justify-center bg-transparent cursor-pointer text-surface-on-surface hover:text-surface-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
      aria-label={isExpanded ? "Collapse" : "Expand"}
      aria-expanded={isExpanded}
    >
      <ChevronDownIcon
        className={cx(
          "size-3.5 motion-safe:transition-transform",
          isExpanded && "rotate-180",
        )}
      />
    </button>
  ) : null;

  return (
    <div
      className={cx(
        "self-stretch flex justify-start items-center gap-2",
        level > 0 && "pl-4",
      )}
    >
      {link}
      {toggle}
    </div>
  );
}
