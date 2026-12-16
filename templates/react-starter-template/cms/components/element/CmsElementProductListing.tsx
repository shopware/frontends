import { getTranslatedProperty } from "@shopware/helpers";

import { cx } from "../../helpers/cx";
import { getConfigValue } from "../../helpers/slots";
import { LISTING_DEFAULTS } from "../../listing/query";
import type { CmsComponentProps } from "../../registry";
import { getCmsPlural, withTranslationDefaults } from "../../translations";
import type { CmsElementProductListing as CmsElementProductListingContent } from "../../types";
import { SwProductCard } from "../shared/SwProductCard";
import { CmsElementProductListingResults } from "./CmsElementProductListingResults";

const translationDefaults = {
  listing: {
    product: "Product",
    products: "Products",
    productCount: "{count} product | {count} products",
  },
};

export function CmsElementProductListing({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsElementProductListingContent>) {
  const listing = ctx.listing ?? content.data?.listing;
  const elements = listing?.elements ?? [];
  const limit = listing?.limit || LISTING_DEFAULTS.limit;
  const current = listing?.page || LISTING_DEFAULTS.page;
  const productTotal = listing?.total || 0;
  const total = Math.ceil(productTotal / limit);
  const layoutType = getConfigValue(content, "boxLayout");
  const categoryName = ctx.isProductSearch
    ? ""
    : getTranslatedProperty(ctx.category, "name");
  const t = withTranslationDefaults(ctx.translations, translationDefaults);

  return (
    <div
      className={cx("max-w-2xl mx-auto lg:max-w-full", className)}
      style={style}
    >
      {categoryName ? (
        <header className="mb-10 lg:mb-16 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h1 className="font-serif text-surface-on-surface text-[clamp(3rem,7vw,7rem)] leading-[0.9] tracking-[-0.02em] break-words min-w-0">
            {categoryName}
          </h1>
          <p className="pb-2 text-surface-on-surface-variant text-[0.6875rem] font-medium uppercase tracking-[0.14em] tabular-nums">
            {getCmsPlural(t.listing.productCount, ctx.locale, productTotal)}
          </p>
        </header>
      ) : null}
      <CmsElementProductListingResults
        productCount={elements.length}
        limit={limit}
        total={total}
        current={current}
        placeholderColor={ctx.config.imagePlaceholder.color}
        isProductSearch={ctx.isProductSearch}
        sorting={listing?.sorting}
        currentFilters={listing?.currentFilters}
        translations={ctx.translations}
      >
        {elements.map((product) => (
          <SwProductCard
            key={product.id}
            product={product}
            ctx={ctx}
            layoutType={layoutType}
            className="w-full"
          />
        ))}
      </CmsElementProductListingResults>
    </div>
  );
}
