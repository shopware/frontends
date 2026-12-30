import { describe, expect, it } from "vitest";

import type { Schemas } from "#shopware";

import { cmsHeadTags } from "./cmsHead";

const page = {
  shopName: "Demo Store",
  route: { path: "/page", fullPath: "/page?p=2" },
  origin: "https://shop.test",
};

function category(fields: Record<string, unknown> = {}) {
  return {
    apiAlias: "category",
    type: "page",
    translated: { name: "Chairs" },
    ...fields,
  } as unknown as Schemas["Category"];
}

function landingPage(fields: Record<string, unknown> = {}) {
  return {
    apiAlias: "landing_page",
    translated: { name: "Sale" },
    ...fields,
  } as unknown as Schemas["LandingPage"];
}

function product(fields: Record<string, unknown> = {}) {
  return {
    apiAlias: "product",
    translated: { name: "Chair", description: "<p>Oak &amp; ash</p>" },
    ...fields,
  } as unknown as Schemas["Product"];
}

describe("cmsHeadTags", () => {
  it("describes a category page and keeps the query in its URL", () => {
    const tags = cmsHeadTags(
      category({
        translated: {
          name: "Chairs",
          metaTitle: "Oak chairs",
          metaDescription: "All our chairs",
          keywords: "chair, oak",
        },
        media: { url: "https://cdn.test/chairs.jpg" },
      }),
      page,
    );

    expect(tags).toEqual({
      title: "Chairs | Demo Store",
      description: "All our chairs",
      keywords: "chair, oak",
      ogTitle: "Oak chairs",
      ogDescription: "All our chairs",
      ogImage: "https://cdn.test/chairs.jpg",
      ogType: "website",
      ogSiteName: "Demo Store",
      url: "https://shop.test/page?p=2",
    });
  });

  it("describes a landing page and leaves out what it does not know", () => {
    const tags = cmsHeadTags(landingPage(), page);

    expect(tags).toEqual({
      title: "Sale | Demo Store",
      ogType: "website",
      ogSiteName: "Demo Store",
      url: "https://shop.test/page?p=2",
    });
  });

  it("describes a product page and drops the query from its URL", () => {
    const tags = cmsHeadTags(
      product({
        cover: {
          media: {
            url: "https://cdn.test/cover.png",
            metaData: { width: 1024, height: 768 },
          },
        },
      }),
      page,
    );

    expect(tags).toEqual({
      title: "Chair | Demo Store",
      ogTitle: "Chair | Demo Store",
      ogDescription: "Oak & ash",
      ogImage: "https://cdn.test/cover.png",
      ogImageWidth: 1024,
      ogImageHeight: 768,
      ogSiteName: "Demo Store",
      url: "https://shop.test/page",
    });
  });

  it("prefers the Open Graph fields of a product, then its meta fields", () => {
    const meta = { metaTitle: "Oak chair", metaDescription: "A chair" };

    expect(
      cmsHeadTags(product({ translated: { name: "Chair", ...meta } }), page),
    ).toMatchObject({ ogTitle: "Oak chair", ogDescription: "A chair" });
    expect(
      cmsHeadTags(
        product({
          translated: {
            name: "Chair",
            ogTitle: "Share me",
            ogDescription: "Shared",
            ...meta,
          },
        }),
        page,
      ),
    ).toMatchObject({ ogTitle: "Share me", ogDescription: "Shared" });
  });

  it.each([
    ["category", category({ translated: {} })],
    ["landing page", landingPage({ translated: {} })],
    ["product", product({ translated: {} })],
  ])("falls back to the shop name for a %s without a name", (_, entity) => {
    expect(cmsHeadTags(entity, page).title).toBe("Demo Store");
  });

  it("has only the page name without a shop name", () => {
    const tags = cmsHeadTags(category(), { ...page, shopName: "" });

    expect(tags.title).toBe("Chairs");
  });
});
