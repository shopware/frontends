import { type Locator, type Page, expect } from "@playwright/test";

export class CartPage {
  readonly page: Page;
  readonly miniCartContainer: Locator;
  readonly miniCartButton: Locator;
  readonly checkoutLink: Locator;
  readonly lineItemImages: Locator;
  readonly lineItemImagePlaceholders: Locator;
  readonly lineItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.miniCartContainer = page.getByTestId("mini-cart-container");
    this.miniCartButton = page.getByTestId("header-mini-cart-button");
    this.checkoutLink = page.getByTestId("checkout-cart-link");
    this.lineItemImages = page.getByTestId("checkout-product-tile-image");
    this.lineItemImagePlaceholders = page.getByTestId(
      "checkout-product-tile-image-placeholder",
    );
    this.lineItems = page.getByTestId("checkout-product-tile-item");
  }

  async visitCartPage() {
    await this.page.goto("/checkout/cart");
  }

  /** Opens the checkout without placing an order, for its summary. */
  async visitCheckoutSummary() {
    await this.page.goto("/checkout");
  }

  async openMiniCart() {
    await expect(this.miniCartButton).toContainText(/[1-9]/, {
      timeout: 30000,
    });
    await this.miniCartButton.click();
    await this.miniCartContainer.waitFor({ state: "visible" });
  }
}
