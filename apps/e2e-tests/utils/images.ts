import type { Locator, Page } from "@playwright/test";

/** Answers Store API calls matching `url` with every `cover` removed. */
export async function removeCovers(page: Page, url: string): Promise<void> {
  await page.route(url, async (route) => {
    // A call can still be in flight when the test ends.
    const response = await route.fetch().catch(() => undefined);
    if (!response) return route.abort().catch(() => undefined);
    const json = await response.json().catch(() => undefined);
    if (json === undefined) return route.fulfill({ response });
    await route.fulfill({ response, json: withoutCovers(json) });
  });
}

function withoutCovers(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(withoutCovers);
  if (!node || typeof node !== "object") return node;
  return Object.fromEntries(
    Object.entries(node)
      .filter(([key]) => key !== "cover")
      .map(([key, value]) => [
        key,
        key === "coverId" ? null : withoutCovers(value),
      ]),
  );
}

/**
 * Counts images in `scope` that finished loading without any pixels, such as
 * an `<img>` whose `src` or `srcset` points at a page or a missing file.
 * Returns `null` while an image on screen is still loading, so
 * `expect.poll(...).toBe(0)` waits for it. Lazy images off screen never load
 * and are left out.
 */
export function countBrokenImages(scope: Locator): Promise<number | null> {
  return scope.locator("img").evaluateAll((elements) => {
    const images = elements as HTMLImageElement[];
    const onScreen = (image: HTMLImageElement) => {
      const box = image.getBoundingClientRect();
      return box.width > 0 && box.bottom > 0 && box.top < window.innerHeight;
    };
    if (images.some((image) => !image.complete && onScreen(image))) {
      return null;
    }
    return images.filter((image) => image.complete && image.naturalWidth === 0)
      .length;
  });
}
