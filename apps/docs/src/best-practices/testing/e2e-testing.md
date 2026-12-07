---
head:
  - - meta
    - name: og:title
      content: "Best practices: E2E Testing with Playwright"
  - - meta
    - name: og:description
      content: "Collection of good practices to help you create reliable tests with Playwright that run against any storefront."
  - - meta
    - name: og:image
      content: "https://frontends-og-image.vercel.app/Best%20practices:%20**E2E%20Testing**.png"
nav:
  position: 10
---

# E2E Testing with Playwright

The Playwright suite in [`apps/e2e-tests`](https://github.com/shopware/frontends/tree/main/apps/e2e-tests) checks what a shopper sees in a storefront. The same specs run against `vue-starter-template`, `react-starter-template` and the templates built on them. This page explains the conventions that make that work, so you can apply them to your own storefront. The suite's [README](https://github.com/shopware/frontends/blob/main/apps/e2e-tests/README.md) is the full manual: setup, every folder, tag and flag, and how to switch the backend.

## Test any storefront

The suite takes one URL, `BASE_E2E_URL`. The goal is a suite that does not know which template serves it: page objects wait for rendered state, not for the Store API requests a template happens to send from the browser. The known exception is the `storeApi` fixture, which learns the endpoint and access key from the first browser `/store-api` request; the specs that register a customer or check out depend on it. One run tests one storefront. To test another one, change the URL, not the specs:

<!-- automd:file src="examples/docs-code-examples/src/generated/best-practices/testing/e2e-testing/run-any-storefront.sh" code lang="bash" no-name -->

```bash
cd apps/e2e-tests
BASE_E2E_URL=http://localhost:3000/ pnpm run test:e2e --project=chromium --workers=1
```

<!-- /automd -->

A local template talks to the public demo backend by default, and this runs the `@writes-*` tests too. Against a backend you do not own, use the [demo-safe command](#organise-specs) instead.

What a storefront must keep for the specs to pass is a contract, not an implementation: the [test ids](#test-ids-are-a-contract) the page objects select on, the `data-*` attributes they read next to them, such as `data-sorting` and `data-sort-key`, the shop's routes, and what the user sees after each step. Templates marked `e2eSuite` in [`templates/manifest.json`](https://github.com/shopware/frontends/blob/main/templates/manifest.json) are the ones the suite targets.

Every template runs against the public demo backend with no configuration. To test against your own Shopware instance, start the storefront with its environment variables pointed at it, as described in [Switch the backend](https://github.com/shopware/frontends/blob/main/apps/e2e-tests/README.md#switch-the-backend).

## Organise specs

Specs are grouped by shop area, one folder per area under `tests/`, such as `catalog`, `cart`, `checkout` or `account`. A new spec goes into the folder of the area it tests, named `<behaviour>.spec.ts`. The area is the folder, not a tag. The README lists [every folder](https://github.com/shopware/frontends/blob/main/apps/e2e-tests/README.md#layout).

Tags say how a test may run:

- `@frontends` marks every spec that `pnpm run test:e2e` runs.
- `@accessibility` marks the axe checks, see [Accessibility testing](./accessibility-testing.md).
- `@writes-customer` marks tests that register a customer or sign in.
- `@writes-order` marks tests that place an order.

A spec imports `test` and `expect` from the suite's fixtures, takes its page objects from them, and carries its tags on the `describe` block:

<!-- automd:file src="apps/e2e-tests/tests/account/login.spec.ts" code lang="ts" no-name -->

```ts
import { expect, test } from "../../fixtures";

test.describe("Login user", { tag: ["@frontends", "@writes-customer"] }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.visitMainPage();
  });

  test("Login user", async ({ customer, homePage, loginForm }) => {
    await homePage.clickOnSignIn();
    await loginForm.login(customer.email, customer.password);
    await expect(homePage.signedIn).toHaveCount(1, { timeout: 30_000 });
  });
});
```

<!-- /automd -->

A test that creates a customer or an order carries a `@writes-*` tag. The nightly run includes them against the public demo. Against a backend you do not own, leave those tests out:

<!-- automd:file src="examples/docs-code-examples/src/generated/best-practices/testing/e2e-testing/run-demo-safe.sh" code lang="bash" no-name -->

```bash
cd apps/e2e-tests
BASE_E2E_URL=https://frontends-starter-template.vercel.app/ \
  pnpm run test:e2e --grep-invert "@writes-" --project=chromium --workers=1
```

<!-- /automd -->

## Feature flags

Some storefront features are optional in Shopware, such as the wishlist or product reviews. `e2e.config.ts` says which ones the shop under test has. Every flag defaults to on:

<!-- automd:file src="apps/e2e-tests/e2e.config.ts" code lang="ts" no-name -->

```ts
import { defineE2eConfig } from "./utils/e2e-config";

export default defineE2eConfig({
  features: {
    wishlist: true,
    productReviews: true,
    sitemap: true,
    companyRegistration: true,
    guestCheckout: true,
  },
});
```

<!-- /automd -->

A test that needs a feature carries an `@ff:<flag>` tag, for example `@ff:wishlist`. When the flag is `false`, the test is skipped with the reason `feature <flag> disabled in e2e.config.ts`. A tag that names an unknown flag fails the test, so a typo cannot skip a spec unnoticed.

Flags describe the shop, never the framework: one config holds for every template in front of the same backend. The README lists [each flag and the backend setting behind it](https://github.com/shopware/frontends/blob/main/apps/e2e-tests/README.md#feature-flags).

## Assert the result

Check what the user sees: the URL, visible content, a notification, a counter. Do not check how the page got there, such as which Store API requests the browser sent, response headers, or whether a page was rendered on the server or cached. Those differ between templates and frameworks, and the user does not see them. Known exceptions still depend on browser requests: `client-routing.spec.ts` checks that client-side navigation sends no `seo-url` request, and `password-recovery.spec.ts` and `error-page.spec.ts` mock the browser's Store API responses.

For example, the suite does not inspect caching headers to prove that one customer's data stays private. [`personal-data-isolation.spec.ts`](https://github.com/shopware/frontends/blob/main/apps/e2e-tests/tests/platform/personal-data-isolation.spec.ts) signs a customer in, then opens the same pages in a second browser context as another visitor, and checks that the customer's name and email appear neither in the HTML nor on the page, and that the visitor is not signed in and sees no items in the cart.

The same applies to waits. Wait for the rendered state you are about to act on or check, never for a request: one template fetches a listing in the browser, another renders it on the server and sends no request at all. Never use hard waits such as `waitForTimeout` in tests that run in CI. The listing page objects wait until the rendered listing reports the requested sorting:

<!-- automd:file src="apps/e2e-tests/page-objects/ListingPage.ts" lines="148:166" code lang="ts" no-name -->

```ts
  protected async sortBy(sortKey: string) {
    const button = this.page.getByTestId("listing-sort-button");
    await button.click();
    // Scoped to the visible button: the closed menu's options are hidden.
    const entry = button
      .locator("..")
      .locator(
        `[data-testid="listing-sort-option"][data-sort-key="${sortKey}"]`,
      );

    await entry.click();
    await expect(
      this.results,
      `The listing response is not sorted by "${sortKey}".`,
    ).toHaveAttribute("data-sorting", sortKey, { timeout: LISTING_TIMEOUT });
    await this.rendered();
    await expect(entry).toHaveAttribute("data-selected", "true");
    await expect(entry).toHaveAttribute("aria-checked", "true");
  }
```

<!-- /automd -->

## Page objects

Follow the page object pattern: each page object holds a cohesive set of locators and actions for one view or component, and specs use only those.

- Give each page object class an unambiguous name.
- A page object only contains properties and methods for interacting with its page or component.
- A page object doesn't have to be an entire HTML page and can be a small component.
- Keep the assertions a test is about in the spec. A page object uses `expect` only to wait until its own action has taken effect.

<!-- automd:file src="apps/e2e-tests/page-objects/LoginPage.ts" code lang="ts" no-name -->

```ts
import type { Locator, Page } from "@playwright/test";

export class LoginForm {
  // Define selectors
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly forgotPasswordLink: Locator;

  // Init selectors using constructor
  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByTestId("login-email-input");
    this.passwordInput = page.getByTestId("login-password-input");
    this.submitButton = page.getByTestId("login-submit-button");
    this.forgotPasswordLink = page.getByTestId("login-forgot-password-link");
  }

  // Define login page methods
  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
```

<!-- /automd -->

## Test ids are a contract

Page objects select elements by their `data-testid` attribute. Add one to:

- Active elements, such as buttons, links and forms
- Passive elements that a test checks, such as a price or product options

### Naming convention

<!-- automd:file src="examples/docs-code-examples/src/generated/best-practices/testing/e2e-testing/naming-convention" code no-name -->

```
data-testid="{scope}-{name}-{type}"
data-testid="header-search-input"
```

<!-- /automd -->

**Scope** - indicates where the element is placed. For example - page
**Name** - defines the element. For example - input name
**Type** - indicates the type of element. For example - input

### Keep selectors in page objects

Every template the suite targets renders the same test ids, so they are a contract between the specs and the templates. Two checks keep it:

- Specs under `tests/` never select by test id. `pnpm --filter e2e-tests lint` fails when `getByTestId` or `data-testid` appears there, so a renamed id stays a one-line change in a page object.
- `pnpm check:e2e-test-ids` at the repository root fails when a test id the page objects use no longer appears in the sources of a template marked `e2eSuite` in `templates/manifest.json`. It does not check which page renders the id, nor the `data-*` attributes the page objects read. The Lint job runs it on pull requests, so a renamed id fails there instead of in the nightly run.

A template can keep hidden copies of a page mounted, as Next.js does after a soft navigation. The suite's `page` fixture therefore makes `page.getByTestId` match visible elements only.

## Run in CI

The [E2E Starter Template workflow](https://github.com/shopware/frontends/blob/main/.github/workflows/e2e-starter-template.yml) builds `vue-starter-template` and runs the suite against it every night. It does not run on pull requests.

To test a deployed storefront instead, such as a pull request's Vercel preview, dispatch the workflow with the `base_url` input. It then skips building and starting the starter. Add `grep_invert=@writes-` when that storefront talks to a backend you do not own:

<!-- automd:file src="examples/docs-code-examples/src/generated/best-practices/testing/e2e-testing/run-in-ci.sh" code lang="bash" no-name -->

```bash
gh workflow run e2e-starter-template.yml --ref <branch> \
  -f base_url=<storefront-url> -f grep_invert=@writes-
```

<!-- /automd -->

A failed run on `main` notifies Slack. A dispatch from another branch does not.
