import { getTranslatedProperty } from "@shopware/helpers";

import { cx } from "../../helpers/cx";
import { formatPrice } from "../../helpers/formatPrice";
import { getConfigValue } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import { withTranslationDefaults } from "../../translations";
import type { CmsElementBuyBox as CmsElementBuyBoxContent } from "../../types";
import { getProductPrice } from "../shared/productPrice";
import { SwProductAddToCart } from "../shared/SwProductAddToCart";
import { SwSharedPrice } from "../shared/SwSharedPrice";
import { SwVariantConfigurator } from "../shared/SwVariantConfigurator";
import { formatReferencePrice } from "./formatReferencePrice";

const translationDefaults = {
  product: {
    previously: "Previously",
    amount: "Amount",
    price: {
      label: "Price",
      to: "To",
      from: "From",
    },
    to: "To",
    from: "From",
    content: "Content",
    pricesIncl: "Prices incl. VAT plus shipping costs",
    pricesExcl: "Prices excl. VAT plus shipping costs",
  },
};

const MICRO_LABEL_CLASS =
  "text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-surface-on-surface-variant";
const TIER_CELL_CLASS =
  "border-b border-outline-outline-variant py-3 pr-4 text-left";

export function CmsElementBuyBox({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsElementBuyBoxContent>) {
  const product = content.data?.product;
  if (!product) return null;

  const translations = withTranslationDefaults(
    ctx.translations,
    translationDefaults,
  );
  const alignment = getConfigValue(content, "alignment");
  const { unitPrice, price, tierPrices, hasListPrice } =
    getProductPrice(product);
  const regulationPrice = price?.regulationPrice?.price;
  const referencePrice = product.calculatedPrice?.referencePrice;
  const purchaseUnit = product.purchaseUnit;
  const unitName = getTranslatedProperty(product.unit, "name");
  const productName = product.translated?.name || "";
  const manufacturerName = getTranslatedProperty(product.manufacturer, "name");

  return (
    <div
      className={cx(
        "h-full w-full flex flex-col",
        alignment === "flex-start" && "justify-start",
        alignment === "flex-end" && "justify-end",
        alignment === "center" && "justify-center",
        className,
      )}
      style={style}
    >
      <div className="self-stretch flex flex-col justify-start items-start gap-8 mt-4 lg:mt-0 min-w-0 lg:sticky lg:top-[calc(var(--sticky-header-height,0px)+2rem)]">
        <div className="self-stretch flex flex-col gap-4">
          {manufacturerName ? (
            <p className={MICRO_LABEL_CLASS}>{manufacturerName}</p>
          ) : null}
          <div className="md:hidden self-stretch text-surface-on-surface text-4xl font-normal font-serif leading-[1.05] tracking-[-0.02em] text-balance">
            {productName}
          </div>

          {tierPrices.length <= 1 ? (
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-baseline gap-x-3">
                {unitPrice ? (
                  <SwSharedPrice
                    className={cx(
                      "text-2xl font-normal tracking-[-0.01em] tabular-nums",
                      hasListPrice
                        ? "text-states-error"
                        : "text-surface-on-surface",
                    )}
                    value={unitPrice}
                    ctx={ctx}
                  />
                ) : null}
                {hasListPrice ? (
                  <SwSharedPrice
                    className="text-base text-surface-on-surface-variant line-through tabular-nums"
                    value={price?.listPrice?.price}
                    ctx={ctx}
                  />
                ) : null}
              </div>
              {regulationPrice ? (
                <div className="text-xs flex text-surface-on-surface-variant">
                  {translations.product.previously}
                  <SwSharedPrice
                    className="ml-1"
                    value={regulationPrice}
                    ctx={ctx}
                  />
                </div>
              ) : null}
            </div>
          ) : (
            <table className="border-collapse table-auto w-full text-sm">
              <thead>
                <tr>
                  <th className={cx(TIER_CELL_CLASS, MICRO_LABEL_CLASS)}>
                    {translations.product.amount}
                  </th>
                  <th className={cx(TIER_CELL_CLASS, MICRO_LABEL_CLASS)}>
                    {translations.product.price.label}
                  </th>
                </tr>
              </thead>
              <tbody>
                {tierPrices.map((tierPrice, index) => (
                  <tr key={tierPrice.label}>
                    <td
                      className={cx(
                        TIER_CELL_CLASS,
                        "text-surface-on-surface-variant",
                      )}
                    >
                      <span>
                        {index < tierPrices.length - 1
                          ? translations.product.to
                          : translations.product.from}
                      </span>{" "}
                      {tierPrice.quantity}
                    </td>
                    <td
                      className={cx(
                        TIER_CELL_CLASS,
                        "text-surface-on-surface tabular-nums",
                      )}
                    >
                      {formatPrice(tierPrice.unitPrice, ctx)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {purchaseUnit && unitName ? (
            <div className="text-sm text-surface-on-surface-variant">
              <span>{`${translations.product.content}: `}</span>
              <span>{`${purchaseUnit} ${unitName}`}</span>
              {referencePrice ? (
                <span>
                  {` ${formatReferencePrice(referencePrice.price, ctx)} / ${referencePrice.referenceUnit} ${referencePrice.unitName}`}
                </span>
              ) : null}
            </div>
          ) : null}

          <span className="text-xs text-surface-on-surface-variant">
            {ctx.taxState === "gross"
              ? translations.product.pricesIncl
              : translations.product.pricesExcl}
          </span>
        </div>

        <SwVariantConfigurator
          product={product}
          optionGroups={content.data?.configuratorSettings}
          ctx={ctx}
          className="self-stretch"
        />
        <SwProductAddToCart product={product} ctx={ctx} />
      </div>
    </div>
  );
}
