"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

import { cx } from "@/cms/client";
import {
  HeartIcon,
  SearchIcon,
  ShoppingCartIcon,
  UserIcon,
} from "@/components/icons";
import { LocaleLink } from "@/components/LocaleLink";
import { Wordmark } from "@/components/Wordmark";
import { LOGIN_PATH } from "@/features/account/redirect";
import { MiniCart } from "@/features/cart/components/MiniCart";
import { useCart } from "@/features/cart/useCart";
import { AccountMenu } from "@/features/layout/components/AccountMenu";
import { MainCounter } from "@/features/layout/components/MainCounter";
import {
  HEADER_ACTION_CLASS,
  HEADER_ACTION_ICON_CLASS,
  HEADER_ACTION_LABEL_CLASS,
} from "@/features/layout/headerAction";
import { HeaderSearch } from "@/features/search/components/HeaderSearch";
import { useSearchPageTerm } from "@/features/search/useSearchPageTerm";
import { useSessionActions } from "@/features/session/components/SessionActionsContext";
import { useSession } from "@/features/session/components/SessionProvider";
import { useWishlist } from "@/features/wishlist/useWishlist";
import { stripLocale } from "@/i18n/config";
import { useLocalePath, useTranslations } from "@/i18n/I18nProvider";

const COUNTER_CLASS = "absolute -top-2 left-1/2";

export function HeaderBar({ menu }: { menu: ReactNode }) {
  const { status, isLoggedIn, customerName } = useSession();
  const { count: cartQuantity } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { retrySession } = useSessionActions();
  const router = useRouter();
  const t = useTranslations();
  const localePath = useLocalePath();
  const [mobileSearchActive, setMobileSearchActive] = useState(false);
  const searchPageTerm = useSearchPageTerm();
  const [typedSearchText, setTypedSearchText] = useState<string | null>(null);
  const searchText = typedSearchText ?? searchPageTerm;
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [checkingSession, setCheckingSession] = useState(false);
  const checkingSessionRef = useRef(false);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const miniCartShown = useRef(false);
  const accountMenuId = useId();
  const miniCartId = useId();
  const showMiniCart = miniCartOpen && cartQuantity > 0;

  if (accountMenuOpen && !isLoggedIn) setAccountMenuOpen(false);
  if (miniCartOpen && cartQuantity === 0) setMiniCartOpen(false);

  const closeAccountMenu = useCallback(() => setAccountMenuOpen(false), []);
  const closeMiniCart = useCallback(() => setMiniCartOpen(false), []);

  const toggleMiniCart = () => {
    if (miniCartOpen) {
      setMiniCartOpen(false);
      return;
    }
    if (cartQuantity === 0) {
      router.push(localePath("/checkout/cart"));
      return;
    }
    setAccountMenuOpen(false);
    setMiniCartOpen(true);
  };

  const goToLogin = () => {
    const { pathname, search, hash } = window.location;
    if (stripLocale(pathname).pathname.replace(/\/+$/, "") === LOGIN_PATH) {
      return;
    }
    router.push(
      localePath(
        `${LOGIN_PATH}?redirect=${encodeURIComponent(`${pathname}${search}${hash}`)}`,
      ),
    );
  };

  const recoverSession = async () => {
    if (checkingSessionRef.current) return;
    checkingSessionRef.current = true;
    setCheckingSession(true);
    try {
      const session = await retrySession();
      if (session.isLoggedIn) setAccountMenuOpen(true);
      else goToLogin();
    } catch {
      goToLogin();
    } finally {
      checkingSessionRef.current = false;
      setCheckingSession(false);
    }
  };

  const openAccount = () => {
    if (isLoggedIn) {
      setMiniCartOpen(false);
      setAccountMenuOpen((open) => !open);
      return;
    }
    if (status === "error") {
      void recoverSession();
      return;
    }
    goToLogin();
  };

  const closeMobileSearch = () => {
    restoreFocus.current = true;
    setMobileSearchActive(false);
  };

  useEffect(() => {
    const wasShown = miniCartShown.current;
    miniCartShown.current = showMiniCart;
    if (!wasShown || showMiniCart || cartQuantity > 0) return;
    if (document.activeElement === document.body) {
      cartButtonRef.current?.focus();
    }
  }, [showMiniCart, cartQuantity]);

  useEffect(() => {
    if (mobileSearchActive || !restoreFocus.current) return;
    restoreFocus.current = false;
    searchButtonRef.current?.focus();
  }, [mobileSearchActive]);

  const accountLabel = t("layout.header.myAccount");
  const wishlistLabel = t("wishlist.header");
  const cartLabel = t("layout.header.cart");
  const showWishlistCount = wishlistCount > 0 && isLoggedIn;

  return (
    <div
      className={cx(
        "relative mx-auto flex w-full max-w-screen-2xl items-center justify-between gap-2 px-4 py-3 sm:gap-6 md:px-8 lg:py-5",
        !mobileSearchActive &&
          "lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-10",
      )}
    >
      {mobileSearchActive ? (
        <>
          <HeaderSearch
            value={searchText}
            onValueChange={setTypedSearchText}
            className="w-full"
            autoFocus
          />
          <button
            type="button"
            className="shrink-0 border-b border-shell-ink text-[0.6875rem] font-medium tracking-[0.14em] text-shell-ink uppercase hover:border-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shell-ink"
            onClick={closeMobileSearch}
          >
            {t("layout.header.closeSearch")}
          </button>
        </>
      ) : (
        <>
          <LocaleLink
            href="/"
            className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-shell-ink lg:col-start-2 lg:row-start-1"
          >
            <Wordmark
              name={t("layout.footer.wordmark")}
              className="text-[1.375rem] text-shell-ink max-[23rem]:[&>:first-child]:hidden max-[22.5rem]:text-base sm:text-[1.75rem]"
            />
          </LocaleLink>
          <HeaderSearch
            value={searchText}
            onValueChange={setTypedSearchText}
            className="flex-1 max-sm:hidden lg:col-start-1 lg:row-start-1 lg:w-full lg:max-w-sm"
          />
          <div className="flex shrink-0 items-center sm:gap-1 lg:col-start-3 lg:row-start-1 lg:justify-self-end">
            <button
              ref={searchButtonRef}
              type="button"
              className={cx(HEADER_ACTION_CLASS, "sm:hidden")}
              aria-label={t("layout.header.search")}
              onClick={() => {
                setAccountMenuOpen(false);
                setMiniCartOpen(false);
                setMobileSearchActive(true);
              }}
            >
              <SearchIcon className={HEADER_ACTION_ICON_CLASS} />
            </button>
            <div className="relative flex">
              <button
                ref={accountButtonRef}
                type="button"
                className={cx(
                  HEADER_ACTION_CLASS,
                  "aria-disabled:cursor-progress aria-disabled:opacity-50",
                )}
                data-testid="header-account-button"
                data-logged-in={String(isLoggedIn)}
                aria-label={accountLabel}
                aria-expanded={isLoggedIn ? accountMenuOpen : undefined}
                aria-controls={isLoggedIn ? accountMenuId : undefined}
                aria-busy={checkingSession || undefined}
                aria-disabled={checkingSession || undefined}
                onClick={openAccount}
              >
                <UserIcon className={HEADER_ACTION_ICON_CLASS} />
                <span className={HEADER_ACTION_LABEL_CLASS}>
                  {accountLabel}
                </span>
              </button>
              {isLoggedIn && accountMenuOpen ? (
                <AccountMenu
                  id={accountMenuId}
                  customerName={customerName}
                  triggerRef={accountButtonRef}
                  onClose={closeAccountMenu}
                />
              ) : null}
            </div>
            <LocaleLink
              href="/wishlist"
              className={HEADER_ACTION_CLASS}
              data-testid="header-wishlist-button"
              aria-label={
                showWishlistCount
                  ? t(
                      "layout.header.wishlistWithCount",
                      { count: wishlistCount },
                      wishlistCount,
                    )
                  : wishlistLabel
              }
            >
              <span className="relative flex">
                <HeartIcon className={HEADER_ACTION_ICON_CLASS} />
                {showWishlistCount ? (
                  <MainCounter
                    count={wishlistCount}
                    className={COUNTER_CLASS}
                    testId="header-wishlist-counter"
                  />
                ) : null}
              </span>
              <span className={HEADER_ACTION_LABEL_CLASS}>{wishlistLabel}</span>
            </LocaleLink>
            <button
              ref={cartButtonRef}
              type="button"
              className={HEADER_ACTION_CLASS}
              data-testid="header-mini-cart-button"
              aria-label={
                cartQuantity > 0
                  ? t(
                      "layout.header.cartWithCount",
                      { count: cartQuantity },
                      cartQuantity,
                    )
                  : cartLabel
              }
              aria-expanded={cartQuantity > 0 ? showMiniCart : undefined}
              aria-controls={showMiniCart ? miniCartId : undefined}
              onClick={toggleMiniCart}
            >
              <span className="relative flex">
                <ShoppingCartIcon className={HEADER_ACTION_ICON_CLASS} />
                {cartQuantity > 0 ? (
                  <MainCounter
                    count={cartQuantity}
                    className={COUNTER_CLASS}
                    testId="header-cart-counter"
                  />
                ) : null}
              </span>
              <span className={HEADER_ACTION_LABEL_CLASS}>{cartLabel}</span>
            </button>
            {menu}
          </div>
        </>
      )}
      {showMiniCart ? (
        <MiniCart
          id={miniCartId}
          triggerRef={cartButtonRef}
          onClose={closeMiniCart}
          className="absolute top-full right-0"
        />
      ) : null}
    </div>
  );
}
