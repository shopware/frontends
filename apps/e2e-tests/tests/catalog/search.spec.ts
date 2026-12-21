import { expect, MOCKED_STORE_API, test } from "../../fixtures";
import { countBrokenImages, removeCovers } from "../../utils/images";
import { productSearchTerm } from "../../utils/store-api";

test.describe("Search phrase", { tag: "@frontends" }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.visitMainPage();
  });

  test("Search phrase and verify result page", async ({
    page,
    homePage,
    searchResultPage,
    storeApi,
  }) => {
    await homePage.typeSearchPhrase(await productSearchTerm(page, storeApi));
    await expect(searchResultPage.searchResultBox).toBeVisible();
  });

  test("Search phrase by suggest and verify result page", async ({
    page,
    homePage,
    searchResultPage,
    storeApi,
  }) => {
    await homePage.searchBySuggest(await productSearchTerm(page, storeApi));
    await expect(searchResultPage.searchResultBox).toBeVisible();
  });

  test(
    "Products without a cover show no broken image",
    { annotation: MOCKED_STORE_API },
    async ({ page, homePage, searchResultPage, storeApi }) => {
      const phrase = await productSearchTerm(page, storeApi);
      // The demo has no product without a cover, so the search answers drop it.
      await removeCovers(page, "**/store-api/search**");

      await homePage.openSuggestions(phrase);
      await expect(homePage.suggestImagePlaceholders.first()).toBeVisible();
      await expect(homePage.suggestImages).toHaveCount(0);
      await expect.poll(() => countBrokenImages(homePage.suggestBox)).toBe(0);

      await homePage.typeSearchPhrase(phrase);
      // The card placeholder keeps the image test id, so check its source.
      await expect(searchResultPage.productImages.first()).toHaveAttribute(
        "src",
        /^data:image\//,
      );
      await expect
        .poll(() => countBrokenImages(searchResultPage.searchResultBox))
        .toBe(0);
    },
  );
});
