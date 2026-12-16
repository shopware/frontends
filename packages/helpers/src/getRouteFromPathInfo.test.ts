import { describe, expect, it } from "vitest";

import {
  getCanonicalPathForTechnicalPath,
  getHeadlessPathInfo,
  getRouteFromPathInfo,
  isTechnicalPath,
  isTechnicalUrl,
} from "./getRouteFromPathInfo";

describe("getRouteFromPathInfo", () => {
  it("detects technical paths", () => {
    expect(isTechnicalPath("/navigation/123")).toBe(true);
    expect(isTechnicalPath("/detail/abc/")).toBe(true);
    expect(isTechnicalPath("/landingPage/landing-1")).toBe(true);
    expect(isTechnicalPath("/page/cms/cms-page-1")).toBe(true);
    expect(isTechnicalPath("/customer-group-registration/group-1")).toBe(true);
  });

  it("returns false for non-technical path", () => {
    expect(isTechnicalPath("/my-seo-path")).toBe(false);
  });

  it("returns navigation route info", () => {
    expect(getRouteFromPathInfo("/navigation/123")).toEqual({
      routeName: "frontend.navigation.page",
      foreignKey: "123",
    });
  });

  it("returns detail route info", () => {
    expect(getRouteFromPathInfo("/detail/abc")).toEqual({
      routeName: "frontend.detail.page",
      foreignKey: "abc",
    });
  });

  it("returns landing page route info", () => {
    expect(getRouteFromPathInfo("/landingPage/landing-1")).toEqual({
      routeName: "frontend.landing.page",
      foreignKey: "landing-1",
    });
  });

  it("returns CMS page route info", () => {
    expect(getRouteFromPathInfo("/page/cms/cms-page-1")).toEqual({
      routeName: "frontend.cms.page.full",
      foreignKey: "cms-page-1",
    });
  });

  it("returns customer group registration route info", () => {
    expect(
      getRouteFromPathInfo("/customer-group-registration/group-1"),
    ).toEqual({
      routeName: "frontend.account.customer-group-registration.page",
      foreignKey: "group-1",
    });
  });

  it("returns null for a CMS page path without an id", () => {
    expect(getRouteFromPathInfo("/page/cms/")).toBeNull();
  });

  it("normalizes trailing slash", () => {
    expect(getRouteFromPathInfo("/navigation/123/")).toEqual({
      routeName: "frontend.navigation.page",
      foreignKey: "123",
    });
  });

  it("returns null for SEO-style path", () => {
    expect(getRouteFromPathInfo("/my-seo-path")).toBeNull();
  });

  it("returns null for invalid technical path with extra segments", () => {
    expect(getRouteFromPathInfo("/navigation/123/extra")).toBeNull();
  });
});

describe("getHeadlessPathInfo", () => {
  it.each([
    ["/detail/product-id", "/store-api/product/product-id"],
    ["/navigation/category-id/", "/store-api/category/category-id"],
    ["/landingPage/landing-id", "/store-api/landing-page/landing-id"],
    [
      "/customer-group-registration/group-id",
      "/store-api/customer-group-registration/config/group-id",
    ],
  ])("maps %s to %s", (path, headlessPathInfo) => {
    expect(getHeadlessPathInfo(path)).toBe(headlessPathInfo);
  });

  it.each(["/page/cms/cms-page-id", "/Product/Example", "/detail/a/b"])(
    "returns null for %s",
    (path) => {
      expect(getHeadlessPathInfo(path)).toBeNull();
    },
  );
});

describe("isTechnicalUrl", () => {
  it.each([
    "/detail/product-id?campaign=summer",
    "https://example.com/navigation/category-id#products",
    "landingPage/landing-id",
    "https://example.com/page/cms/cms-page-id",
  ])("detects technical URL %s", (url) => {
    expect(isTechnicalUrl(url, "https://example.com")).toBe(true);
  });

  it.each([
    "/Product/Example",
    "https://example.com/Category/Outdoor",
    "https://[invalid",
  ])("returns false for non-technical URL %s", (url) => {
    expect(isTechnicalUrl(url, "https://example.com")).toBe(false);
  });
});

describe("getCanonicalPathForTechnicalPath", () => {
  it.each([
    ["/navigation/category-id", "Category/Outdoor", "/Category/Outdoor"],
    ["/detail/product-id", "Product/Example", "/Product/Example"],
    ["/landingPage/landing-id", "Campaign/Summer", "/Campaign/Summer"],
    [
      "/customer-group-registration/group-id",
      "Trade-account",
      "/Trade-account",
    ],
  ])(
    "resolves mapped technical path %s",
    (technicalPath, seoPathInfo, expectedPath) => {
      expect(
        getCanonicalPathForTechnicalPath(technicalPath, { seoPathInfo }),
      ).toBe(expectedPath);
    },
  );

  it("removes a leading slash of the SEO path", () => {
    expect(
      getCanonicalPathForTechnicalPath("/detail/product-id/", {
        seoPathInfo: "/Product/Example",
      }),
    ).toBe("/Product/Example");
  });

  it("keeps the trailing slash of a category SEO path", () => {
    expect(
      getCanonicalPathForTechnicalPath("/navigation/category-id", {
        seoPathInfo: "Category/Outdoor/",
      }),
    ).toBe("/Category/Outdoor/");
  });

  it.each([undefined, {}, { seoPathInfo: undefined }, { seoPathInfo: null }])(
    "returns null without a usable SEO mapping",
    (seoUrl) => {
      expect(
        getCanonicalPathForTechnicalPath("/detail/product-id", seoUrl),
      ).toBeNull();
    },
  );

  it("resolves an empty SEO path to the storefront root", () => {
    expect(
      getCanonicalPathForTechnicalPath("/navigation/root-category-id", {
        seoPathInfo: "",
      }),
    ).toBe("/");
  });

  it("returns null for a non-technical request", () => {
    expect(
      getCanonicalPathForTechnicalPath("/Product/Example", {
        seoPathInfo: "Product/Example",
      }),
    ).toBeNull();
  });

  it("does not redirect to another technical path", () => {
    expect(
      getCanonicalPathForTechnicalPath("/detail/product-id", {
        seoPathInfo: "detail/other-product-id",
      }),
    ).toBeNull();
  });
});
