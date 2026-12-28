"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FocusEvent } from "react";

import { cx } from "@/cms/client";
import { ChevronRightSmallIcon } from "@/components/icons";
import { stripLocale } from "@/i18n/config";
import { useTranslations } from "@/i18n/I18nProvider";

import type { NavigationNode } from "../navigationTree";
import { NavigationLink } from "./NavigationLink";

export function normalizePath(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function pagePath(path: string): string {
  return normalizePath(stripLocale(path).pathname);
}

const WRAPPER_CLASS =
  "relative border-b border-shell-line bg-surface-surface text-shell-ink";
const NAV_CLASS = "mx-auto w-full max-w-screen-2xl px-4 md:px-8";
const LIST_CLASS = "flex min-h-12 justify-center-safe gap-x-10 overflow-x-auto";
const ITEM_CLASS =
  "relative flex min-h-12 items-center px-1 text-[0.6875rem] font-medium tracking-[0.14em] whitespace-nowrap uppercase after:absolute after:inset-x-1 after:bottom-3 after:h-px after:origin-left after:scale-x-0 after:bg-shell-ink after:ease-editorial hover:after:scale-x-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-shell-ink aria-expanded:after:scale-x-100 aria-[current=page]:font-semibold aria-[current=page]:after:scale-x-100 motion-safe:after:transition-transform motion-safe:after:duration-500";
const MICRO_LABEL_CLASS =
  "text-[0.6875rem] font-medium tracking-[0.14em] uppercase";
const FLYOUT_FOCUS_CLASS =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shell-accent-strong";

type OpenMenu = { id: string; pathname: string };

export function TopNavigationPlaceholder() {
  return (
    <div className={WRAPPER_CLASS} aria-hidden="true">
      <div className={NAV_CLASS}>
        <div className={LIST_CLASS} />
      </div>
    </div>
  );
}

export function TopNavigation({ tree }: { tree: NavigationNode[] }) {
  const pathname = usePathname();
  const t = useTranslations();
  const [menu, setMenu] = useState<OpenMenu>();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef(new Map<string, HTMLAnchorElement>());

  const currentPath = pagePath(pathname);
  const currentMenuPosition = menu?.pathname === pathname ? menu.id : undefined;

  const open = (id: string) => setMenu({ id, pathname });
  const close = () => setMenu(undefined);

  useEffect(() => {
    if (currentMenuPosition === undefined) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (wrapperRef.current?.contains(document.activeElement)) {
        itemRefs.current.get(currentMenuPosition)?.focus();
      }
      setMenu(undefined);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentMenuPosition]);

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node) {
      if (!event.currentTarget.contains(next)) close();
      return;
    }
    if (!event.currentTarget.matches(":hover")) close();
  };

  return (
    <div
      ref={wrapperRef}
      className={WRAPPER_CLASS}
      onMouseLeave={close}
      onBlur={handleBlur}
    >
      <nav
        aria-label={t("layout.ariaLabels.mainNavigation")}
        className={NAV_CLASS}
      >
        <ul className={LIST_CLASS}>
          {tree.map((node) => {
            const hasChildren = node.children.length > 0;
            const active = pagePath(node.href) === currentPath;
            const expanded = hasChildren && currentMenuPosition === node.id;
            return (
              <li key={node.id} className="flex shrink-0">
                <NavigationLink
                  ref={(element) => {
                    if (element) {
                      itemRefs.current.set(node.id, element);
                    } else {
                      itemRefs.current.delete(node.id);
                    }
                  }}
                  node={node}
                  data-testid="header-navigation-link"
                  className={ITEM_CLASS}
                  aria-expanded={hasChildren ? expanded : undefined}
                  aria-current={active ? "page" : undefined}
                  onFocus={() => open(node.id)}
                  onMouseEnter={() => open(node.id)}
                  onClick={close}
                >
                  {node.name}
                </NavigationLink>
                {expanded ? (
                  <div className="absolute inset-x-0 top-full z-10 max-h-[calc(100dvh_-_var(--sticky-header-height))] w-full overflow-y-auto overscroll-contain border-y border-shell-line bg-surface-surface text-shell-ink">
                    <div className="mx-auto grid w-full max-w-screen-2xl grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-16 px-4 py-14 md:px-8">
                      <div className="columns-3 gap-10">
                        {node.children.map((child) => (
                          <div
                            key={child.id}
                            className="mb-10 break-inside-avoid-column"
                          >
                            <NavigationLink
                              node={child}
                              className={cx(
                                "mb-5 flex w-fit items-center gap-1.5 text-shell-ink hover:text-shell-accent-strong",
                                MICRO_LABEL_CLASS,
                                FLYOUT_FOCUS_CLASS,
                              )}
                              onClick={close}
                            >
                              {child.name}
                              {child.children.length > 0 ? (
                                <ChevronRightSmallIcon className="h-2.5 w-1.5 shrink-0" />
                              ) : null}
                            </NavigationLink>
                            {child.children.length > 0 ? (
                              <ul className="flex flex-col gap-3">
                                {child.children.map((grandChild) => (
                                  <li key={grandChild.id}>
                                    <NavigationLink
                                      node={grandChild}
                                      className={cx(
                                        "text-sm text-surface-on-surface-variant transition-colors hover:text-shell-ink",
                                        FLYOUT_FOCUS_CLASS,
                                      )}
                                      onClick={close}
                                    >
                                      {grandChild.name}
                                    </NavigationLink>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col items-start justify-between gap-8 border-l border-shell-line pl-12">
                        <p
                          lang={node.lang}
                          aria-hidden="true"
                          className="font-serif text-[clamp(3.5rem,7vw,7.5rem)] leading-[0.9] tracking-[-0.02em] break-words text-shell-ink"
                        >
                          {node.name}
                        </p>
                        <NavigationLink
                          node={node}
                          lang={undefined}
                          className={cx(
                            "border-b border-shell-ink pb-1 transition-colors hover:border-shell-accent-strong hover:text-shell-accent-strong",
                            MICRO_LABEL_CLASS,
                            FLYOUT_FOCUS_CLASS,
                          )}
                          onClick={close}
                        >
                          {t("layout.navigation.shopAll", {
                            category: node.name,
                          })}
                        </NavigationLink>
                      </div>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
