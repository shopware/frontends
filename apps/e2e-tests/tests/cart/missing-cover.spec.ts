import { expect, MOCKED_STORE_API, test } from "../../fixtures";
import { countBrokenImages, removeCovers } from "../../utils/images";

// ProductPage.addToCart alone budgets 60s for its retries.
test.setTimeout(90000);

test(
  "Cart item without a cover shows a placeholder",
  { tag: "@frontends", annotation: MOCKED_STORE_API },
  async ({ page, homePage, productPage, cartPage }) => {
    // The demo has no product without a cover, so every cart answer drops it.
    await removeCovers(page, "**/store-api/checkout/cart**");
    await homePage.visitMainPage();
    await homePage.openCartPage();
    await productPage.addToCart();

    await cartPage.openMiniCart();
    await expect(cartPage.lineItemImagePlaceholders).toBeVisible();
    await expect(cartPage.lineItemImages).toHaveCount(0);

    await cartPage.visitCartPage();
    await expect(cartPage.lineItemImagePlaceholders).toBeVisible();
    await expect(cartPage.lineItemImages).toHaveCount(0);
    await expect.poll(() => countBrokenImages(cartPage.lineItems)).toBe(0);

    // The checkout summary renders the same tile.
    await cartPage.visitCheckoutSummary();
    await expect(cartPage.lineItemImagePlaceholders).toBeVisible();
    await expect(cartPage.lineItemImages).toHaveCount(0);
    await expect.poll(() => countBrokenImages(cartPage.lineItems)).toBe(0);
  },
);
