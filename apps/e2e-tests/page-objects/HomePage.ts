import { expect, type Locator, type Page } from "@playwright/test";

import { LoginForm } from "./LoginPage";

export class HomePage {
  readonly page: Page;
  readonly accountButton: Locator;
  readonly linkToRegistrationPage: Locator;
  readonly searchBar: Locator;
  readonly signedIn: Locator;
  readonly myAccountLink: Locator;
  readonly suggestResultLink: Locator;
  readonly suggestBox: Locator;
  readonly suggestLinks: Locator;
  readonly suggestImages: Locator;
  readonly suggestImagePlaceholders: Locator;
  readonly navigationLinks: Locator;
  readonly content: Locator;

  constructor(page: Page) {
    this.page = page;
    this.accountButton = page.getByTestId("header-account-button");
    this.searchBar = page.getByTestId("header-search-input");
    this.linkToRegistrationPage = page.getByTestId("login-sign-up-button");
    this.signedIn = page.locator(
      '[data-testid="header-account-button"][data-logged-in="true"]',
    );
    this.myAccountLink = page.getByTestId("header-my-account-link");
    this.suggestResultLink = page.getByTestId(
      "layout-search-result-box-more-link",
    );
    this.suggestBox = page.getByTestId("layout-search-result-box");
    this.suggestLinks = page.getByTestId("layout-search-suggest-link");
    this.suggestImages = page.getByTestId("layout-search-suggest-image");
    this.suggestImagePlaceholders = page.getByTestId(
      "layout-search-suggest-image-placeholder",
    );
    this.navigationLinks = page.getByTestId("header-navigation-link");
    this.content = page.locator("body");
  }

  async visitMainPage() {
    await this.page.goto("/");
  }

  async visit(path: string) {
    const response = await this.page.goto(path);
    if (!response) throw new Error(`Opening ${path} returned no response.`);
    return response;
  }

  async clickOnSignIn() {
    const emailInput = this.page.getByTestId("login-email-input");

    // The header is clickable before Vue hydrates it, and an early click is
    // dropped silently. Retry until the panel opens.
    await expect(async () => {
      if (await emailInput.isVisible()) return;
      await this.accountButton.click({ timeout: 5000 });
      await emailInput.waitFor({ state: "visible", timeout: 5000 });
    }).toPass({ intervals: [500, 1000, 2000], timeout: 45000 });
  }

  /** The wishlist is server side, so a logged out toggle opens a login modal. */
  async loginAs(email: string, password: string) {
    if (!this.page.url().startsWith("http")) await this.visitMainPage();
    await this.clickOnSignIn();
    await new LoginForm(this.page).login(email, password);
    await this.signedIn.waitFor({ state: "visible" });
  }

  async openCartPage() {
    await this.openFirstCategoryPage();
    await this.openFirstProductPage();
  }

  async openCategoryPage() {
    await this.openFirstCategoryPage();
  }

  /**
   * Entries tried in order by href: not every one lists products, and a click
   * swaps the URL long before the listing renders.
   */
  async openFirstCategoryPage() {
    const sameTabEntries = this.page.locator(
      '[data-testid="header-navigation-link"]:not([target="_blank"])',
    );
    await sameTabEntries.first().waitFor({ state: "visible" });

    // Plain data, not Locators: those would point at the previous document
    // after the goto below, and the next read would block until the timeout.
    const candidates = (
      await sameTabEntries.evaluateAll((entries) =>
        entries.map((entry) => ({
          label: entry.textContent?.trim() || "(unnamed)",
          href: entry.getAttribute("href"),
        })),
      )
    ).slice(0, 3);

    const tried: string[] = [];
    for (const { label, href } of candidates) {
      if (!href) {
        tried.push(`${label} (no href)`);
        continue;
      }
      tried.push(label);
      await this.page.goto(href);
      try {
        await this.page
          .getByTestId("product-box-product-name-link")
          .first()
          .waitFor({ state: "visible", timeout: 5000 });
        await this.waitForHydration();
        return;
      } catch {
        continue;
      }
    }

    throw new Error(
      `No top navigation entry opened a product listing. Tried: ${tried.join(", ")}.`,
    );
  }

  async openFirstProductPage() {
    // By href, not by click: a click swaps the URL long before the detail page
    // renders, and the card can be replaced under it if the listing re-renders.
    const link = this.page.getByTestId("product-box-product-name-link").first();
    await link.waitFor({ state: "visible" });
    const href = await link.getAttribute("href");
    if (!href) {
      throw new Error("The first product card carries no link.");
    }

    await this.page.goto(href);
    await this.page
      .getByTestId("product-quantity")
      .waitFor({ state: "visible" });
  }

  /** Some templates link to a register page, the starter renders it inline. */
  async openRegistrationPage() {
    const form = this.page.getByTestId("registration-form");
    const signUpLink = this.linkToRegistrationPage;

    // A single isVisible() probe races the login step: a false reading skips
    // the click, then waits out the timeout on a form never opened.
    await expect(async () => {
      if (await form.isVisible()) return;
      await signUpLink.click({ timeout: 5000 });
      await form.waitFor({ state: "visible", timeout: 5000 });
    }).toPass({ intervals: [500, 1000, 2000], timeout: 45000 });
  }

  async typeSearchPhrase(phrase: string) {
    await this.fillSearchPhrase(phrase);
    await this.page.keyboard.press("Enter");
  }

  async searchBySuggest(phrase: string) {
    await this.fillSearchPhrase(phrase);
    await this.suggestResultLink.click();
  }

  async openSuggestions(phrase: string) {
    await this.fillSearchPhrase(phrase);
    await this.suggestLinks.first().waitFor({ state: "visible" });
  }

  private async fillSearchPhrase(phrase: string) {
    await expect(async () => {
      await this.searchBar.fill(phrase, { timeout: 5000 });
      await this.suggestBox.waitFor({ state: "visible", timeout: 5000 });
    }).toPass({ intervals: [500, 1000, 2000], timeout: 45000 });
  }

  /** The toggle is <client-only>, so its presence means the listing is hydrated. */
  async waitForHydration() {
    await this.page
      .getByTestId("product-box-toggle-wishlist-button")
      .first()
      .waitFor({ state: "visible" });
  }

  /** From a listing, not the landing page, where cards sit in sliders. */
  async addProductToWishlist() {
    await this.openFirstCategoryPage();

    // A toggle: clicking a product already wishlisted would remove it.
    const toggles = this.page.getByTestId("product-box-toggle-wishlist-button");
    await toggles.first().waitFor();
    const states = await toggles.evaluateAll((controls) =>
      controls.map((control) => control.getAttribute("data-in-wishlist")),
    );
    const index = states.indexOf("false");
    if (index === -1) {
      throw new Error("Every product on this listing is already wishlisted.");
    }

    await toggles.nth(index).click();
    await expect(toggles.nth(index)).toHaveAttribute(
      "data-in-wishlist",
      "true",
      { timeout: 30000 },
    );
  }

  async openMyAccount() {
    await expect(async () => {
      if (await this.myAccountLink.isVisible()) return;
      await this.signedIn.click({ timeout: 5000 });
      await this.myAccountLink.waitFor({ state: "visible", timeout: 5000 });
    }).toPass({ intervals: [500, 1000, 2000], timeout: 45000 });
    await this.myAccountLink.click();
    await this.page.waitForURL("**/account");
  }
}
