import { expect, MOCKED_STORE_API, test } from "../../fixtures";

test.describe("Error page", { tag: "@frontends" }, () => {
  test("Unknown URL renders the 404 page", async ({ page, errorPage }) => {
    const response = await page.goto(`/this-page-does-not-exist-${Date.now()}`);

    expect(response?.status()).toBe(404);
    await expect(errorPage.errorContainer).toBeVisible();
    await expect(errorPage.errorContainer.locator("h1")).toContainText("404");

    await errorPage.homeButton.click();
    await expect(page).toHaveURL((url) => url.pathname === "/");
    await expect(errorPage.errorContainer).toHaveCount(0);
  });

  for (const path of [
    "/detail/00000000000000000000000000000000",
    "/navigation/00000000000000000000000000000000",
    "/landingPage/00000000000000000000000000000000",
    "/customer-group-registration/00000000000000000000000000000000",
    "/customer-group-registration/not-an-id",
  ]) {
    test(`Technical URL ${path} without an entity renders the 404 page`, async ({
      page,
      errorPage,
    }) => {
      await page.goto(path);

      // React streams this page with status 200, so only the page is checked.
      await expect(errorPage.errorContainer.locator("h1")).toContainText("404");
    });
  }

  test(
    "Maintenance mode renders the maintenance page",
    { annotation: MOCKED_STORE_API },
    async ({ page, errorPage }) => {
      await page.route("**/store-api/**", (route) =>
        route.fulfill({
          status: 503,
          json: {
            errors: [
              {
                status: "503",
                code: "FRAMEWORK__API_SALES_CHANNEL_MAINTENANCE_MODE",
                detail: "The sales channel is in maintenance mode.",
              },
            ],
          },
        }),
      );
      // Rendered in the browser (ssr: false), so the mock sees every call.
      await page.goto("/account/login");

      await expect(errorPage.maintenanceContainer).toBeVisible();
      await expect(errorPage.errorContainer).toHaveCount(0);
    },
  );
});
