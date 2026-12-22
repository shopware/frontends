import { expect, test } from "../../fixtures";

test.describe("Product link preview", { tag: "@frontends" }, () => {
  test("Product page serves the tags for a link card", async ({
    page,
    homePage,
    browser,
  }) => {
    await homePage.visitMainPage();
    test.skip(
      (await page.locator("#__nuxt").count()) === 0,
      "The React starter has no product tags for link cards",
    );
    await homePage.openCartPage();

    // What a crawler reads: the server HTML, no script runs.
    const context = await browser.newContext({ javaScriptEnabled: false });
    const served = await context.newPage();
    await served.goto(page.url());
    const meta = (key: string) =>
      served
        .locator(`meta[property="${key}"], meta[name="${key}"]`)
        .getAttribute("content");

    expect(await meta("og:type")).toBe("product");
    expect(await meta("twitter:card")).toBe("summary_large_image");
    expect(await meta("og:image")).toBeTruthy();
    expect(new URL((await meta("og:url")) ?? "").pathname).toBe(
      new URL(page.url()).pathname,
    );
    const siteName = (await meta("og:site_name")) ?? "";
    expect(siteName).toBeTruthy();
    expect(await served.title()).toContain(` | ${siteName}`);
    expect(["in stock", "out of stock", "preorder"]).toContain(
      await meta("product:availability"),
    );

    const jsonLd = (
      await served
        .locator('script[type="application/ld+json"]')
        .allTextContents()
    )
      .map((block) => JSON.parse(block))
      .find((block) => block["@type"] === "Product");
    expect(jsonLd, "Product JSON-LD").toBeDefined();
    expect(jsonLd.sku).toBeTruthy();
    expect(jsonLd.offers.availability).toMatch(/^https:\/\/schema\.org\//);
    // One unit costs the offer price, or a tier price inside the range.
    const { price, lowPrice = price, highPrice = price } = jsonLd.offers;
    const amount = Number(await meta("product:price:amount"));
    expect(amount).toBeGreaterThanOrEqual(lowPrice);
    expect(amount).toBeLessThanOrEqual(highPrice);
    expect(await meta("product:price:currency")).toBe(
      jsonLd.offers.priceCurrency,
    );

    await context.close();
  });
});
