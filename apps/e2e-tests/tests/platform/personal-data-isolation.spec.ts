import type { Page } from "@playwright/test";

import { test as base, expect } from "../../fixtures";
import { CartPage } from "../../page-objects/CartPage";
import { HomePage } from "../../page-objects/HomePage";
import { LoginForm } from "../../page-objects/LoginPage";
import { readContextToken } from "../../utils/store-api";

const PERSONAL_ROUTES = [
  "/checkout",
  "/checkout/cart",
  "/account",
  "/account/order",
  "/wishlist",
];
const LOCALE_PREFIXES = ["/de-DE", "/pl-PL"];
const LOCALE_ROUTES = ["/checkout/cart", "/account"];

const test = base.extend<{ visitor: Page }>({
  visitor: async ({ browser }, use) => {
    const context = await browser.newContext();
    await use(await context.newPage());
    await context.close();
  },
});

test.describe(
  "Personal data isolation",
  { tag: ["@frontends", "@writes-customer"] },
  () => {
    test.setTimeout(240_000);

    test("a signed-in customer's name, email and cart never reach another visitor", async ({
      customer,
      homePage,
      productPage,
      cartPage,
      request,
      visitor,
    }, testInfo) => {
      await homePage.loginAs(customer.email, customer.password);
      await homePage.visit("/account");
      await expect(homePage.content).toContainText(customer.email, {
        timeout: 30_000,
      });
      await homePage.openFirstCategoryPage();
      const categoryPath = new URL(homePage.page.url()).pathname;
      await homePage.openFirstProductPage();
      const productPath = new URL(homePage.page.url()).pathname;
      await productPage.addToCart();
      await expect(cartPage.miniCartButton).toContainText(/[1-9]/, {
        timeout: 30_000,
      });

      const prefixes: string[] = [];
      for (const prefix of LOCALE_PREFIXES) {
        const status = (await request.get(prefix)).status();
        if (status === 404) {
          testInfo.annotations.push({
            type: "skipped-locale",
            description: `${prefix} answered 404`,
          });
          continue;
        }
        expect(status, `${prefix} answered ${status}`).toBeLessThan(400);
        prefixes.push(prefix);
      }
      const paths = [
        categoryPath,
        productPath,
        ...PERSONAL_ROUTES,
        ...prefixes.flatMap((prefix) =>
          LOCALE_ROUTES.map((route) => `${prefix}${route}`),
        ),
      ];

      for (const path of paths) {
        const response = await homePage.visit(path);
        expect(response.ok(), `${path} answered ${response.status()}`).toBe(
          true,
        );
      }
      await expect(homePage.signedIn).toBeVisible();
      const customerToken = await readContextToken(homePage.page);
      expect(customerToken, "the customer has no session cookie").toBeTruthy();

      const visitorHome = new HomePage(visitor);
      const visitorCart = new CartPage(visitor);
      const personalData = [
        customer.email,
        customer.firstName,
        customer.lastName,
      ];

      for (const path of paths) {
        const response = await visitorHome.visit(path);
        expect(response.ok(), `${path} answered ${response.status()}`).toBe(
          true,
        );
        await expect(visitor.getByRole("banner"), path).toBeVisible();
        if (/\/account(\/|$)/.test(path)) {
          await expect(
            new LoginForm(visitor).usernameInput,
            path,
          ).toBeVisible();
        }
        const html = await response.text();
        expect(html, `${path} delivered the session token`).not.toContain(
          customerToken as string,
        );
        for (const value of personalData) {
          expect(html, `${path} delivered "${value}"`).not.toContain(value);
          await expect(visitorHome.content, path).not.toContainText(value);
        }
        await visitor.waitForLoadState("networkidle");
        await expect
          .poll(() => readContextToken(visitor), {
            message: `${path} left the visitor without a session cookie`,
          })
          .toBeTruthy();
        expect(
          await readContextToken(visitor),
          `${path} handed the customer's session to the visitor`,
        ).not.toBe(customerToken);
        await expect(visitorHome.signedIn, path).toHaveCount(0);
        await expect(
          visitorCart.miniCartButton.filter({ hasText: /[1-9]/ }),
          path,
        ).toHaveCount(0);
      }
    });
  },
);
