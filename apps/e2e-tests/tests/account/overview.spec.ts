import { expect, MOCKED_STORE_API, test } from "../../fixtures";

const NEWSLETTER_STATUS = "**/store-api/account/newsletter-recipient";

test.describe(
  "Account overview",
  { tag: ["@frontends", "@writes-customer"] },
  () => {
    test(
      "Overview hides only the newsletter section when its status cannot be read",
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
        test.skip(
          (await page.locator("#__nuxt").count()) === 0,
          "The React starter keeps the newsletter section when the read fails",
        );
        await homePage.clickOnSignIn();
        await loginForm.login(customer.email, customer.password);
        await expect(homePage.signedIn).toHaveCount(1, { timeout: 30_000 });

        const statusRead = page.waitForResponse(NEWSLETTER_STATUS);
        await myAccountPage.visitOverview();
        await statusRead;
        await expect(myAccountPage.newsletterSection).toBeVisible();

        // What B2B Components answer for an employee.
        await page.route(NEWSLETTER_STATUS, (route) =>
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
        const failedRead = page.waitForResponse(NEWSLETTER_STATUS);
        // A full page load: only then can the failed read replace the page.
        await myAccountPage.visitOverview();
        await failedRead;

        await expect(
          myAccountPage.overviewPersonalData(customer.email),
        ).toBeVisible();
        await expect(myAccountPage.newsletterSection).toHaveCount(0);
        await expect(errorPage.errorContainer).toHaveCount(0);
      },
    );
  },
);
