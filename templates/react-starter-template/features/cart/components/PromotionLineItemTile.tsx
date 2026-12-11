"use client";

import { useId } from "react";

import type { Schemas } from "#shopware";
import { cx } from "@/cms/client";
import { TagIcon } from "@/components/icons";
import { Price } from "@/components/Price";
import { useContentLang } from "@/i18n/ContentLanguageProvider";
import { useTranslations } from "@/i18n/I18nProvider";

export type PromotionLineItemTileProps = {
  item: Schemas["LineItem"];
  onRemove: (id: string) => void;
  className?: string;
};

export function PromotionLineItemTile({
  item,
  onRemove,
  className,
}: PromotionLineItemTileProps) {
  const t = useTranslations();
  const contentLang = useContentLang();
  const labelId = useId();

  return (
    <div
      className={cx("flex gap-4 sm:gap-6", className)}
      data-testid="checkout-product-tile-item"
      data-product-id={item.referencedId}
      data-line-item-type="promotion"
    >
      <div className="flex aspect-[3/4] w-20 shrink-0 items-center justify-center bg-shell-sand sm:w-28">
        <TagIcon className="size-6 text-shell-ink" />
      </div>
      <div className="grid grow grid-cols-[minmax(0,1fr)_auto] content-between gap-x-4 gap-y-4 py-1">
        <div
          id={labelId}
          data-testid="cart-promotion-name"
          className="text-sm font-medium text-surface-on-surface sm:text-base"
        >
          <span lang={contentLang}>{item.label}</span>
          <span className="mt-2 block w-fit rounded-full bg-states-success-container px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-[0.14em] text-states-on-success-container uppercase">
            {t("cart.promotion")}
          </span>
        </div>
        <Price
          data-testid="cart-promotion-price"
          className="ml-auto justify-start text-right text-sm text-surface-on-surface sm:text-base"
          value={item.price?.totalPrice}
        />
        <div className="col-span-2 content-end text-right">
          {item.removable ? (
            <button
              type="button"
              data-testid="promotion-remove-button"
              data-line-item-remove
              aria-describedby={labelId}
              className="inline-flex items-center text-[0.6875rem] font-medium tracking-[0.14em] text-surface-on-surface-variant uppercase underline decoration-1 underline-offset-4 transition-colors hover:text-surface-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
              onClick={() => onRemove(item.id)}
            >
              {t("cart.remove")}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
