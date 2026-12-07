import type { Page } from "@playwright/test";

export function addedToCartNotification(page: Page) {
  return page
    .getByTestId("notification-element-success")
    .filter({ has: page.getByTestId("notification-element-action") })
    .last();
}

/** A notification of any type whose message contains the text. */
export function notificationWith(page: Page, text: string) {
  return page
    .getByTestId("notification-element-message")
    .filter({ hasText: text });
}
