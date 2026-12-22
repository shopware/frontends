import {
  getBiggestThumbnailUrl,
  getProductManufacturerName,
  getTranslatedProperty,
} from "@shopware/helpers";
import { createDefu } from "defu";

import type { Schemas } from "#shopware";

export type ProductAvailability =
  | "InStock"
  | "LimitedAvailability"
  | "OutOfStock"
  | "PreOrder";

export type JsonLDObject = { [key: string]: JsonLDValue };
export type JsonLDValue =
  | string
  | number
  | undefined
  | JsonLDObject
  | JsonLDValue[];

const SCHEMA = "https://schema.org";
const DESCRIPTION_MAX_LENGTH = 255;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

// Meta's values for product:availability.
const META_AVAILABILITY: Record<ProductAvailability, string> = {
  InStock: "in stock",
  LimitedAvailability: "in stock",
  OutOfStock: "out of stock",
  PreOrder: "preorder",
};

function decodeEntity(match: string, entity: string): string {
  const name = entity.toLowerCase();
  if (!name.startsWith("#")) return ENTITIES[name] ?? match;
  const code = name.startsWith("#x")
    ? Number.parseInt(name.slice(2), 16)
    : Number(name.slice(1));
  return code <= 0x10ffff ? String.fromCodePoint(code) : match;
}

export function htmlToPlainText(html: string): string {
  return html
    .split("<")
    .map((part, index) => (index ? part.slice(part.indexOf(">") + 1) : part))
    .join(" ")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, decodeEntity)
    .replace(/\s+/g, " ")
    .trim();
}

export function productShareDescription(product: Schemas["Product"]): string {
  const text = htmlToPlainText(getTranslatedProperty(product, "description"));
  return text.length > DESCRIPTION_MAX_LENGTH
    ? `${text.slice(0, DESCRIPTION_MAX_LENGTH - 1).trimEnd()}…`
    : text;
}

export function productAvailability(
  product: Schemas["Product"],
  now: number,
): ProductAvailability {
  if (product.available === false) return "OutOfStock";
  if (product.releaseDate && Date.parse(product.releaseDate) > now) {
    return "PreOrder";
  }
  const stock = product.availableStock ?? product.stock;
  if (stock >= (product.minPurchase ?? 1)) return "InStock";
  if (product.isCloseout) return "OutOfStock";
  return product.restockTime ? "LimitedAvailability" : "InStock";
}

/** The unit prices the buy box can show: one, or one per tier. */
function productUnitPrices(product: Schemas["Product"]): number[] {
  const tiers = product.calculatedPrices ?? [];
  if (tiers.length) return tiers.map((tier) => tier.unitPrice);
  return product.calculatedPrice ? [product.calculatedPrice.unitPrice] : [];
}

export function productSharePrice(
  product: Schemas["Product"],
): number | undefined {
  return productUnitPrices(product)[0];
}

export function productShareImage(
  product: Schemas["Product"],
): { url: string; width?: number; height?: number } | undefined {
  const media = [product.openGraphMedia, product.cover?.media].find(
    (media) => media?.url,
  );
  if (!media) return;
  const url = getBiggestThumbnailUrl(media) || media.url;
  const size =
    media.thumbnails?.find((thumbnail) => thumbnail.url === url) ??
    media.metaData;
  return { url, width: size?.width, height: size?.height };
}

export function productShareTags(
  product: Schemas["Product"],
  { currencyCode, now }: { currencyCode: string; now: number },
): { property: string; content: string }[] {
  const price = productSharePrice(product);
  const tags: Record<string, string | undefined> = {
    "og:type": "product",
    "product:price:amount": price?.toString(),
    "product:price:currency": price === undefined ? undefined : currencyCode,
    "product:availability":
      META_AVAILABILITY[productAvailability(product, now)],
    "product:brand": getProductManufacturerName(product),
  };
  return Object.entries(tags).flatMap(([property, content]) =>
    content ? [{ property, content }] : [],
  );
}

/** A deep merge where the first object wins. Its arrays replace, not join. */
export const mergeJsonLd = createDefu((merged, key, value) => {
  if (!Array.isArray(value)) return false;
  merged[key] = value;
  return true;
});

export function productJsonLd(
  product: Schemas["Product"],
  {
    url,
    currencyCode,
    now,
  }: { url: string; currencyCode: string; now: number },
): JsonLDObject {
  const brand = getProductManufacturerName(product);
  const image = product.cover?.media?.url;
  const prices = productUnitPrices(product);
  const offer = {
    priceCurrency: currencyCode,
    availability: `${SCHEMA}/${productAvailability(product, now)}`,
    url,
  };
  const offers =
    prices.length > 1
      ? {
          "@type": "AggregateOffer",
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          offerCount: prices.length,
          ...offer,
        }
      : { "@type": "Offer", price: prices[0], ...offer };
  return {
    "@context": SCHEMA,
    "@type": "Product",
    name: getTranslatedProperty(product, "name"),
    description: htmlToPlainText(getTranslatedProperty(product, "description")),
    sku: product.productNumber,
    url,
    ...(product.ean ? { ean: product.ean } : {}),
    ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
    ...(image ? { image: [image] } : {}),
    ...(prices.length ? { offers } : {}),
  };
}
