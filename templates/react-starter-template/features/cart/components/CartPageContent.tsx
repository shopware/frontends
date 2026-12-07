"use client";

import { useState } from "react";

import { BaseButton, cx } from "@/cms/client";
import { LocaleLink } from "@/components/LocaleLink";
import { CartTotals } from "@/features/cart/components/CartTotals";
import { CheckoutProductTile } from "@/features/cart/components/CheckoutProductTile";
import { PromotionCodeForm } from "@/features/cart/components/PromotionCodeForm";
import { useCartLoadNotices } from "@/features/cart/components/useCartLoadNotices";
import { useLineItemActions } from "@/features/cart/components/useLineItemActions";
import { useCart } from "@/features/cart/useCart";
import { SHELL_BUTTON_PRIMARY_CLASS } from "@/features/layout/shellButton";
import { useTranslations } from "@/i18n/I18nProvider";

const PRIMARY_LINK_CLASS = cx(
  SHELL_BUTTON_PRIMARY_CLASS,
  "inline-block px-8 py-4 text-center text-xs leading-5 tracking-[0.14em] uppercase",
);

const MICRO_LABEL_CLASS =
  "text-[0.6875rem] font-medium tracking-[0.14em] text-surface-on-surface-variant uppercase";

export function CartPageContent() {
  const { status, cart, lineItems, count, isEmpty, refresh } = useCart();
  const { remove, updateQuantity } = useLineItemActions();
  useCartLoadNotices();
  const t = useTranslations();
  const [retrying, setRetrying] = useState(false);

  async function retry() {
    setRetrying(true);
    try {
      await refresh();
    } finally {
      setRetrying(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-screen-2xl px-4 pb-24 md:px-8">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2 border-b border-shell-line pt-12 pb-8 md:pt-16">
        <h1 className="font-serif text-[clamp(3rem,7vw,6rem)] leading-[0.9] tracking-[-0.02em] text-surface-on-surface">
          {t("cart.title")}
        </h1>
        {status !== "loading" && !isEmpty ? (
          <p
            data-testid="cart-item-count"
            className={cx(MICRO_LABEL_CLASS, "pb-2")}
          >
            {t("cart.itemCount", { count }, count)}
          </p>
        ) : null}
      </div>
      {status === "loading" ? (
        <CartPageSkeleton />
      ) : isEmpty ? (
        <div className="flex flex-col items-center justify-center py-24 text-center md:py-32">
          {status === "error" && !cart ? (
            <>
              <p
                role="alert"
                className="mb-8 max-w-xl text-lg text-surface-on-surface"
              >
                {t("errors.message-default")}
              </p>
              <BaseButton
                variant="secondary"
                className="mb-4"
                disabled={retrying}
                aria-busy={retrying || undefined}
                onClick={() => {
                  void retry();
                }}
              >
                {t("listing.retry")}
              </BaseButton>
            </>
          ) : (
            <p className="mb-10 font-serif text-[clamp(2rem,4vw,3rem)] leading-tight text-surface-on-surface">
              {t("cart.emptyCartLabel")}
            </p>
          )}
          <LocaleLink href="/" className={PRIMARY_LINK_CLASS}>
            {t("cart.continueShopping")}
          </LocaleLink>
        </div>
      ) : (
        <div className="grid gap-12 pt-4 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16 xl:gap-24">
          <ul className="divide-y divide-shell-line">
            {lineItems.map((item) => (
              <li key={item.id} className="flex py-8">
                <CheckoutProductTile
                  item={item}
                  className="w-full"
                  onRemove={(id) => {
                    void remove(id);
                  }}
                  onChangeQuantity={updateQuantity}
                />
              </li>
            ))}
          </ul>
          <section
            aria-labelledby="cart-summary-heading"
            className="self-start bg-shell-sand p-6 md:p-8 lg:sticky lg:top-[calc(var(--sticky-header-height)_+_1.5rem)] lg:mt-8"
          >
            <h2
              id="cart-summary-heading"
              className="mb-6 font-serif text-[2rem] leading-none text-surface-on-surface"
            >
              {t("checkout.summary")}
            </h2>
            <CartTotals withShippingMethod withShippingEstimate />
            <PromotionCodeForm
              id="cart-promotion-code"
              className="mt-8 border-t border-shell-line pt-6"
            />
            <LocaleLink
              href="/checkout"
              className={cx(PRIMARY_LINK_CLASS, "mt-8 block w-full")}
            >
              {t("cart.proceedToCheckout")}
            </LocaleLink>
          </section>
        </div>
      )}
    </div>
  );
}

function CartPageSkeleton() {
  return (
    <div
      aria-busy="true"
      data-testid="cart-page-skeleton"
      className="mb-10 pt-4"
    >
      {[0, 1].map((row) => (
        <div
          key={row}
          className="flex animate-pulse gap-4 border-b border-shell-line py-8 sm:gap-6"
        >
          <div className="aspect-[3/4] w-20 shrink-0 bg-surface-surface-container sm:w-28" />
          <div className="flex grow flex-col gap-3 py-2.5">
            <div className="h-5 w-2/3 rounded-sm bg-surface-surface-container" />
            <div className="h-5 w-1/4 rounded-sm bg-surface-surface-container" />
          </div>
        </div>
      ))}
    </div>
  );
}
