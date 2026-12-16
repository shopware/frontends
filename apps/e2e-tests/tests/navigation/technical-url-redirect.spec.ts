import { expect, test } from "../../fixtures";
import { entityIdBySeoPath } from "../../utils/store-api";

test.describe("Technical URL redirect", { tag: "@frontends" }, () => {
  test("Technical category URL opens the listing on its SEO path", async ({
    page,
    homePage,
    categoryPage,
    storeApi,
  }) => {
    await homePage.visitMainPage();
    await homePage.openCategoryPage();
    const seoPath = new URL(page.url()).pathname;
    const categoryId = await entityIdBySeoPath(page, storeApi, seoPath);

    await homePage.visit(`/navigation/${categoryId}`);

    // The whole path: without its trailing slash a category SEO path is a 404.
    await expect(page).toHaveURL((url) => url.pathname === seoPath);
    await expect(categoryPage.productImages.first()).toBeVisible();
  });
});
