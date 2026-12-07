import Link from "next/link";

import type { Schemas } from "#shopware";

import type { BoxLayout } from "../../types";
import { getProductPrice } from "./productPrice";
import { SwListingProductPrice } from "./SwListingProductPrice";
import type { ProductPriceContext } from "./SwListingProductPrice";
import { SwProductCardAddToCartButton } from "./SwProductCardActions";
import { SwProductRating } from "./SwProductRating";

export type SwProductCardDetailsTranslations = {
  product: {
    addToCart: string;
    addedToCart: string;
    viewCart: string;
    details: string;
  };
  errors: Record<string, string>;
};

export type SwProductCardDetailsProps = {
  product: Schemas["Product"];
  ctx: ProductPriceContext;
  productName: string | null;
  productManufacturer?: string | null;
  translations: SwProductCardDetailsTranslations;
  productLink: string;
  cartLink: string;
  layoutType?: BoxLayout;
};

const ACTION_CLASS =
  "self-stretch w-full min-h-10 inline-flex justify-center items-center gap-2 rounded-sm border border-outline-outline-variant text-surface-on-surface text-[0.6875rem] font-medium uppercase tracking-[0.14em] transition-colors hover:border-shell-ink hover:bg-shell-ink hover:text-shell-on-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-outline-outline-variant disabled:hover:bg-transparent disabled:hover:text-surface-on-surface";

export function SwProductCardDetails({
  product,
  ctx,
  productName,
  productManufacturer,
  translations,
  productLink,
  cartLink,
  layoutType,
}: SwProductCardDetailsProps) {
  const isMinimalLayout = layoutType === "minimal";
  const showBuyButton =
    !getProductPrice(product).displayFrom && (product.childCount ?? 0) <= 0;

  return (
    <div className="self-stretch pt-4 flex flex-col justify-between items-start gap-5 flex-1">
      <div className="self-stretch flex flex-col md:flex-row md:justify-between md:items-start gap-x-4 gap-y-1">
        <div className="min-w-0 flex-1 flex flex-col gap-1">
          {productManufacturer ? (
            <div className="text-surface-on-surface-variant text-[0.6875rem] font-medium uppercase tracking-[0.14em] leading-tight">
              {productManufacturer}
            </div>
          ) : null}

          <Link
            href={productLink}
            className="text-surface-on-surface text-sm font-normal leading-snug line-clamp-2 break-words underline-offset-4 decoration-1 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
            data-testid="product-box-product-name-link"
          >
            {productName}
          </Link>
        </div>

        {isMinimalLayout ? (
          <SwProductRating
            rating={product.ratingAverage ?? 0}
            reviewCount={product.productReviews?.length ?? 0}
            className="md:pt-0.5"
          />
        ) : (
          <SwListingProductPrice
            product={product}
            ctx={ctx}
            className="md:justify-end md:text-right"
            data-testid="product-box-product-price"
          />
        )}
      </div>

      {isMinimalLayout ? null : showBuyButton ? (
        <SwProductCardAddToCartButton
          productId={product.id}
          productName={productName ?? ""}
          available={!!product.available}
          cartLink={cartLink}
          className={ACTION_CLASS}
          translations={{
            addToCart: translations.product.addToCart,
            addedToCart: translations.product.addedToCart,
            viewCart: translations.product.viewCart,
            errors: translations.errors,
          }}
        />
      ) : (
        <Link href={productLink} className={ACTION_CLASS}>
          {translations.product.details}
        </Link>
      )}
    </div>
  );
}
