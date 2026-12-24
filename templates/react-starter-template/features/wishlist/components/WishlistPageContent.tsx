"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Ref } from "react";

import type { Schemas } from "#shopware";
import { BaseButton, cx, useCmsActions } from "@/cms/client";
import { LocaleLink } from "@/components/LocaleLink";
import { AccountPageHeader } from "@/features/account/components/AccountPageHeader";
import {
  SHELL_BUTTON_PRIMARY_CLASS,
  SHELL_BUTTON_SECONDARY_CLASS,
} from "@/features/layout/shellButton";
import { PageSizeSelector } from "@/features/paging/components/PageSizeSelector";
import { Pagination } from "@/features/paging/components/Pagination";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
} from "@/features/paging/pagination";
import { scrollToList } from "@/features/paging/scrollToList";
import { usePagedList } from "@/features/paging/usePagedList";
import type { PagedListRead } from "@/features/paging/usePagedList";
import { useSessionActions } from "@/features/session/components/SessionActionsContext";
import { useSession } from "@/features/session/components/SessionProvider";
import { useLocalePath, useTranslations } from "@/i18n/I18nProvider";
import { hasApiErrorCode } from "@/platform/shopware/apiErrors";

import { useWishlist } from "../useWishlist";
import { CUSTOMER_NOT_LOGGED_IN, readWishlistPage } from "../wishlistApi";
import {
  WishlistProductTile,
  WishlistProductTileSkeleton,
} from "./WishlistProductTile";

const GRID_CLASS =
  "grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-3 xl:grid-cols-4";

const MAX_SKELETONS = 4;

const LINK_BUTTON_CLASS =
  "inline-flex min-h-12 items-center justify-center px-8 py-3 text-xs leading-5 tracking-[0.14em] uppercase";

const PRIMARY_LINK_CLASS = cx(SHELL_BUTTON_PRIMARY_CLASS, LINK_BUTTON_CLASS);

const SECONDARY_LINK_CLASS = cx(
  SHELL_BUTTON_SECONDARY_CLASS,
  LINK_BUTTON_CLASS,
);

const FAILURE_MESSAGE = "[Wishlist] reading the wishlist failed";

function SkeletonGrid({ count }: { count: number }) {
  const t = useTranslations();
  return (
    <div aria-busy="true">
      <output className="sr-only">{t("listing.loading")}</output>
      <ul className={GRID_CLASS}>
        {Array.from({ length: Math.min(count, MAX_SKELETONS) }, (_, index) => (
          <WishlistProductTileSkeleton key={index} />
        ))}
      </ul>
    </div>
  );
}

function WishlistHeader({
  headingRef,
}: {
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const t = useTranslations();
  return (
    <AccountPageHeader
      className="mb-10"
      title={t("wishlist.header")}
      subtitle={t("wishlist.subHeader")}
      headingRef={headingRef}
    />
  );
}

function NotLoggedIn() {
  const t = useTranslations();
  const localePath = useLocalePath();
  const login = `/account/login?redirect=${encodeURIComponent(localePath("/wishlist"))}`;

  return (
    <div className="flex flex-col items-start gap-8">
      <AccountPageHeader
        title={t("wishlist.notLoggedIn.title")}
        subtitle={t("wishlist.notLoggedIn.description")}
      />
      <div className="flex flex-wrap gap-4">
        <LocaleLink href={login} className={PRIMARY_LINK_CLASS}>
          {t("wishlist.notLoggedIn.login")}
        </LocaleLink>
        <LocaleLink
          href={`${login}#registration`}
          className={SECONDARY_LINK_CLASS}
        >
          {t("wishlist.notLoggedIn.register")}
        </LocaleLink>
        <LocaleLink href="/" className={SECONDARY_LINK_CLASS}>
          {t("wishlist.notLoggedIn.continueShopping")}
        </LocaleLink>
      </div>
    </div>
  );
}

function EmptyWishlist({
  headingRef,
}: {
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const t = useTranslations();
  return (
    <div
      data-testid="wishlist-empty-container"
      className="flex flex-col items-center gap-10 border-y border-shell-line py-24 text-center md:py-32"
    >
      <p className="text-[0.6875rem] font-medium tracking-[0.14em] text-surface-on-surface-variant uppercase">
        {t("wishlist.header")}
      </p>
      <AccountPageHeader
        className="items-center"
        title={t("wishlist.empty.title")}
        subtitle={t("wishlist.empty.description")}
        headingRef={headingRef}
      />
      <LocaleLink href="/" className={PRIMARY_LINK_CLASS}>
        {t("wishlist.empty.continueShopping")}
      </LocaleLink>
    </div>
  );
}

function WishlistProducts() {
  const t = useTranslations();
  const { refreshSession } = useSessionActions();
  const read = useCallback<PagedListRead<Schemas["Product"]>>(
    async (client, params) => {
      try {
        return await readWishlistPage(client, params);
      } catch (error) {
        if (hasApiErrorCode(error, CUSTOMER_NOT_LOGGED_IN)) {
          void refreshSession();
        }
        throw error;
      }
    },
    [refreshSession],
  );
  const list = usePagedList(read, DEFAULT_PAGE_SIZE, FAILURE_MESSAGE);
  const pageSizeId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusHeadingAfterRead = useRef(false);
  const { status, data, limit, totalPages } = list;
  const loading = status === "loading";
  const { clear } = useWishlist();
  const { notify } = useCmsActions();
  const [clearing, setClearing] = useState(false);
  const clearingRef = useRef(false);

  async function clearWishlist() {
    if (clearingRef.current) return;
    clearingRef.current = true;
    setClearing(true);
    try {
      const result = await clear();
      if (!result.ok) {
        notify({
          type: "error",
          message: result.message ?? t("messages.error"),
        });
        if (result.loggedOut) void refreshSession();
      }
      focusHeadingAfterRead.current = true;
      await list.retry();
    } finally {
      clearingRef.current = false;
      setClearing(false);
    }
  }

  useEffect(() => {
    if (status !== "ready" || !focusHeadingAfterRead.current) return;
    focusHeadingAfterRead.current = false;
    headingRef.current?.focus();
  }, [status, data]);

  if (status === "error") {
    return (
      <>
        <WishlistHeader />
        <div className="py-8 text-center text-sm" role="alert">
          <p className="text-surface-on-surface-variant">
            {t("listing.error")}
          </p>
          <button
            type="button"
            className="mt-3 text-surface-on-surface underline"
            onClick={() => {
              void list.retry();
            }}
          >
            {t("listing.retry")}
          </button>
        </div>
      </>
    );
  }

  if (!data) {
    return (
      <>
        <WishlistHeader />
        <SkeletonGrid count={limit} />
      </>
    );
  }

  if (data.total === 0) return <EmptyWishlist headingRef={headingRef} />;

  return (
    <>
      <WishlistHeader headingRef={headingRef} />
      <div className="mb-10 flex justify-end border-y border-shell-line py-2">
        <BaseButton
          variant="ghost"
          size="small"
          className="tracking-[0.14em] uppercase underline decoration-1 underline-offset-4 aria-disabled:cursor-progress aria-disabled:opacity-60"
          data-testid="clear-wishlist-button"
          aria-disabled={clearing || undefined}
          aria-busy={clearing || undefined}
          onClick={() => {
            void clearWishlist();
          }}
        >
          {t("wishlist.clearWishlist")}
        </BaseButton>
      </div>
      <div
        ref={listRef}
        className={cx(
          "transition-opacity",
          loading && "pointer-events-none opacity-60",
        )}
        aria-busy={loading}
      >
        <ul className={GRID_CLASS}>
          {data.elements.map((product) => (
            <WishlistProductTile
              key={product.id}
              product={product}
              onRemoved={() => {
                focusHeadingAfterRead.current = true;
                void list.retry();
              }}
            />
          ))}
        </ul>
      </div>
      <div className="mt-8 mb-12 flex flex-col items-center gap-4 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-2">
        <Pagination
          className="sm:col-start-2"
          total={totalPages}
          current={Math.min(list.page, totalPages)}
          onChangePage={(page) => {
            scrollToList(listRef.current);
            void list.changePage(page);
          }}
        />
        <PageSizeSelector
          id={pageSizeId}
          className="sm:col-start-3 sm:justify-self-end"
          value={limit}
          options={PAGE_SIZE_OPTIONS}
          onChange={(size) => {
            void list.changeLimit(size);
          }}
        />
      </div>
    </>
  );
}

export function WishlistPageContent() {
  const session = useSession();
  const customerId = session.context?.customer?.id;
  const currencyId = session.context?.currency?.id;

  function renderBody() {
    if (session.status === "loading") {
      return (
        <>
          <WishlistHeader />
          <SkeletonGrid count={DEFAULT_PAGE_SIZE} />
        </>
      );
    }
    if (!session.isLoggedIn) return <NotLoggedIn />;
    return <WishlistProducts key={`${customerId}:${currencyId}`} />;
  }

  return (
    <div className="mx-auto w-full max-w-screen-2xl px-4 py-12 md:px-8 md:py-20">
      {renderBody()}
    </div>
  );
}
