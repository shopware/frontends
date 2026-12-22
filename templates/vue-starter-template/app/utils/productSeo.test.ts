import { describe, expect, it } from "vitest";

import type { Schemas } from "#shopware";

import {
  htmlToPlainText,
  mergeJsonLd,
  productAvailability,
  productJsonLd,
  productShareDescription,
  productShareImage,
  productShareTags,
} from "./productSeo";

const NOW = Date.parse("2026-12-21T12:00:00Z");
const context = {
  url: "https://shop.test/chair",
  currencyCode: "EUR",
  now: NOW,
};

function product(fields: Record<string, unknown> = {}) {
  return {
    productNumber: "SW-1",
    translated: { name: "Chair", description: "<p>Oak &amp; ash</p>" },
    available: true,
    stock: 5,
    minPurchase: 1,
    calculatedPrice: { unitPrice: 99.5 },
    calculatedPrices: [],
    ...fields,
  } as unknown as Schemas["Product"];
}

describe("htmlToPlainText", () => {
  it("drops tags, decodes entities and collapses spaces", () => {
    expect(
      htmlToPlainText("<p>Oak &amp; ash</p>\n<ul><li>5&nbsp;&#8364;</li></ul>"),
    ).toBe("Oak & ash 5 €");
  });

  it("keeps an entity it does not know", () => {
    expect(htmlToPlainText("&unknown; &#99999999;")).toBe(
      "&unknown; &#99999999;",
    );
  });
});

describe("productShareDescription", () => {
  it("cuts a long description at 255 characters", () => {
    const text = productShareDescription(
      product({ translated: { description: `<p>${"a".repeat(300)}</p>` } }),
    );

    expect(text).toHaveLength(255);
    expect(text.endsWith("…")).toBe(true);
  });
});

describe("productAvailability", () => {
  it.each([
    ["in stock", {}, "InStock"],
    ["sold out but orderable", { stock: 0 }, "InStock"],
    ["oversold but orderable", { stock: -1 }, "InStock"],
    [
      "sold out with a restock time",
      { stock: 0, restockTime: 3 },
      "LimitedAvailability",
    ],
    ["a sold out closeout", { stock: 0, isCloseout: true }, "OutOfStock"],
    ["unavailable", { available: false }, "OutOfStock"],
    ["released later", { releaseDate: "2027-01-01T00:00:00Z" }, "PreOrder"],
    [
      "unavailable and released later",
      { available: false, releaseDate: "2027-01-01T00:00:00Z" },
      "OutOfStock",
    ],
    ["released before", { releaseDate: "2026-01-01T00:00:00Z" }, "InStock"],
  ])("%s", (_, fields, expected) => {
    expect(productAvailability(product(fields), NOW)).toBe(expected);
  });

  it("prefers the available stock", () => {
    expect(
      productAvailability(
        product({ stock: 5, availableStock: 0, isCloseout: true }),
        NOW,
      ),
    ).toBe("OutOfStock");
  });
});

describe("productShareImage", () => {
  const thumbnails = [
    { url: "https://cdn.test/400.jpg", width: 400, height: 300 },
    { url: "https://cdn.test/1920.jpg", width: 1920, height: 1440 },
  ];

  it("takes the biggest thumbnail of the Open Graph media", () => {
    const image = productShareImage(
      product({
        openGraphMedia: { url: "https://cdn.test/og.jpg", thumbnails },
        cover: { media: { url: "https://cdn.test/cover.jpg" } },
      }),
    );

    expect(image).toEqual({
      url: "https://cdn.test/1920.jpg",
      width: 1920,
      height: 1440,
    });
  });

  it("falls back to the original cover without thumbnails", () => {
    const image = productShareImage(
      product({
        cover: {
          media: {
            url: "https://cdn.test/cover.png",
            thumbnails: [],
            metaData: { width: 1024, height: 1024 },
          },
        },
      }),
    );

    expect(image).toEqual({
      url: "https://cdn.test/cover.png",
      width: 1024,
      height: 1024,
    });
  });

  it("is left out without media", () => {
    expect(productShareImage(product())).toBeUndefined();
  });
});

describe("productShareTags", () => {
  it("lists type, price, availability and brand", () => {
    const tags = productShareTags(
      product({ manufacturer: { translated: { name: "Kvist & Co." } } }),
      context,
    );

    expect(tags).toEqual([
      { property: "og:type", content: "product" },
      { property: "product:price:amount", content: "99.5" },
      { property: "product:price:currency", content: "EUR" },
      { property: "product:availability", content: "in stock" },
      { property: "product:brand", content: "Kvist & Co." },
    ]);
  });

  it("takes the first tier price and leaves out what it does not know", () => {
    const tags = productShareTags(
      product({
        available: false,
        calculatedPrices: [{ unitPrice: 90 }, { unitPrice: 80 }],
      }),
      context,
    );

    expect(tags).toEqual([
      { property: "og:type", content: "product" },
      { property: "product:price:amount", content: "90" },
      { property: "product:price:currency", content: "EUR" },
      { property: "product:availability", content: "out of stock" },
    ]);
  });

  it("has no price tags without a price", () => {
    const tags = productShareTags(
      product({ calculatedPrice: undefined }),
      context,
    );

    expect(tags.map((tag) => tag.property)).toEqual([
      "og:type",
      "product:availability",
    ]);
  });
});

describe("productJsonLd", () => {
  it("describes the product with one offer, a brand and an image", () => {
    const jsonLd = productJsonLd(
      product({
        ean: "4006381333931",
        manufacturer: { translated: { name: "Kvist & Co." } },
        cover: { media: { url: "https://cdn.test/cover.png" } },
      }),
      context,
    );

    expect(jsonLd).toStrictEqual({
      "@context": "https://schema.org",
      "@type": "Product",
      name: "Chair",
      description: "Oak & ash",
      sku: "SW-1",
      url: "https://shop.test/chair",
      ean: "4006381333931",
      brand: { "@type": "Brand", name: "Kvist & Co." },
      image: ["https://cdn.test/cover.png"],
      offers: {
        "@type": "Offer",
        price: 99.5,
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        url: "https://shop.test/chair",
      },
    });
  });

  it("offers a price range for tier prices and leaves out what it does not know", () => {
    const jsonLd = productJsonLd(
      product({ calculatedPrices: [{ unitPrice: 90 }, { unitPrice: 80 }] }),
      context,
    );

    expect(jsonLd).not.toHaveProperty("ean");
    expect(jsonLd).not.toHaveProperty("brand");
    expect(jsonLd).not.toHaveProperty("image");
    expect(jsonLd.offers).toEqual({
      "@type": "AggregateOffer",
      lowPrice: 80,
      highPrice: 90,
      offerCount: 2,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: "https://shop.test/chair",
    });
  });

  it("has no offer without a price", () => {
    expect(
      productJsonLd(product({ calculatedPrice: undefined }), context),
    ).not.toHaveProperty("offers");
  });
});

describe("mergeJsonLd", () => {
  it("lets the first object win and replaces arrays", () => {
    const jsonLd = mergeJsonLd(
      {
        name: "Stool",
        image: ["https://cdn.test/own.png"],
        offers: { priceValidUntil: "2027-01-01" },
      },
      {
        name: "Chair",
        sku: "SW-1",
        image: ["https://cdn.test/cover.png"],
        offers: { "@type": "Offer", price: 99.5 },
      },
    );

    expect(jsonLd).toEqual({
      name: "Stool",
      sku: "SW-1",
      image: ["https://cdn.test/own.png"],
      offers: {
        "@type": "Offer",
        price: 99.5,
        priceValidUntil: "2027-01-01",
      },
    });
  });
});
