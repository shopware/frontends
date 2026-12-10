import { describe, expect, it } from "vitest";

import { resolveCmsNavigationUrl } from "./resolveCmsNavigationUrl";

const PLACEHOLDER = "124c71d524604ccbad6042edce3ac799";

describe("resolveCmsNavigationUrl", () => {
  it("rewrites a navigation placeholder link and applies the prefix", () => {
    expect(
      resolveCmsNavigationUrl(`${PLACEHOLDER}/navigation/abc123#`, "de"),
    ).toBe("/de/navigation/abc123#");
    expect(resolveCmsNavigationUrl("en-GB/navigation/abc123", "de-DE")).toBe(
      "/de-DE/navigation/abc123",
    );
    expect(
      resolveCmsNavigationUrl(`${PLACEHOLDER}/navigation/abc?p=2`, "en"),
    ).toBe("/en/navigation/abc?p=2");
  });

  it("rewrites without a prefix", () => {
    expect(resolveCmsNavigationUrl(`${PLACEHOLDER}/navigation/abc`, "")).toBe(
      "/navigation/abc",
    );
  });

  it.each([
    "https://example.com/foo/navigation/abc",
    "https://example.com/navigation/abc",
    "http://example.com/navigation/abc",
    "//example.com/navigation/abc",
    "mailto:a@b.c?subject=x/navigation/abc",
    "tel:123/navigation/abc",
    "#section/navigation/abc",
    "/test-url/abc",
    "/detail/abc",
  ])("leaves %s unchanged", (url) => {
    expect(resolveCmsNavigationUrl(url, "de")).toBe(url);
  });

  it("does not truncate relative paths with extra leading segments", () => {
    expect(resolveCmsNavigationUrl("a/b/navigation/abc", "de")).toBe(
      "a/b/navigation/abc",
    );
    expect(resolveCmsNavigationUrl("/en/navigation/123", "de")).toBe(
      "/en/navigation/123",
    );
    expect(resolveCmsNavigationUrl("a/navigation/abc/more", "de")).toBe(
      "a/navigation/abc/more",
    );
  });

  it("cannot turn a relative href into a javascript: URL", () => {
    const href = "x/javascript://%0aalert(1)/a/navigation/b";
    const resolved = resolveCmsNavigationUrl(href, "de");
    expect(resolved).toBe(href);
    expect(resolved.toLowerCase()).not.toMatch(/^\s*javascript:/);
  });
});
