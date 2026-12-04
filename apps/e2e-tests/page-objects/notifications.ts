import type { Page } from "@playwright/test";

export function addedToCartNotification(page: Page) {
  return page
    .getByTestId("notification-element-success")
    .filter({ has: page.getByTestId("notification-element-action") })
    .last();
}
