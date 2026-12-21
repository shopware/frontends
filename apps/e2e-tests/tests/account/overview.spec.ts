import { expect, MOCKED_STORE_API, test } from "../../fixtures";

test.describe(
  "Account overview",
  { tag: ["@frontends", "@writes-customer"] },
  () => {
    test(
      "Overview renders when the newsletter status cannot be read",
      { annotation: MOCKED_STORE_API },
      async ({
        page,
        customer,
        homePage,
        loginForm,
        myAccountPage,
        errorPage,
      }) => {
        await homePage.visitMainPage();
        await homePage.clickOnSignIn();
        await loginForm.login(customer.email, customer.password);
        await expect(homePage.signedIn).toHaveCount(1, { timeout: 30_000 });

        // What B2B Components answer for an employee.
        await page.route("**/store-api/account/newsletter-recipient", (route) =>
          route.fulfill({
            status: 403,
            json: {
              errors: [
                {
                  status: "403",
                  code: "B2B__BUSINESS_PARTNER_NOT_LOGGED_IN",
                  detail: "Business partner is not logged in.",
                },
              ],
            },
          }),
        );
        // A full page load: only then did the failed read replace the page.
        await myAccountPage.visitOverview();

        await expect(
          myAccountPage.overviewPersonalData(customer.email),
        ).toBeVisible();
        await expect(errorPage.errorContainer).toHaveCount(0);
      },
    );
  },
);
