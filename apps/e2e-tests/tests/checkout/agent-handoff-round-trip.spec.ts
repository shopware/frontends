import { faker } from "@faker-js/faker";
import type { APIRequestContext } from "@playwright/test";

import { expect, test } from "../../fixtures";
import { uniqueEmail } from "../../utils/data-helpers";

/**
 * The handoff end to end: an agent builds a checkout over UCP REST through
 * the storefront's proxy, the buyer confirms the handoff and places the order
 * through the storefront UI, and the agent's checkout read has to answer
 * "completed" with the order. That last step needs a version of the
 * agentic-commerce plugin newer than 1.4.0, which records the orders buyers
 * place themselves (shopware/agentic-commerce#391). Skips where the handoff
 * is off, or where the Shopware behind the proxy has no UCP, like the public
 * demo backend.
 */

// Set E2E_REQUIRE_UCP=1 when the shop under test must have UCP. A skip then
// becomes a failure, so a misconfigured shop cannot pass by skipping.
const REQUIRE_UCP = process.env.E2E_REQUIRE_UCP === "1";
const UCP_LINK = '</.well-known/ucp>; rel="service-meta"';
const CONTINUE_BUTTON = { name: "Continue with this cart" };

let idempotencyCounter = 0;

/** One UCP REST call through the storefront's proxy, as an agent makes it. */
async function ucp<T>(
  request: APIRequestContext,
  origin: string,
  method: "POST" | "GET",
  path: string,
  body?: Record<string, unknown>,
): Promise<T> {
  const response = await request.fetch(`${origin}${path}`, {
    method,
    headers: {
      "UCP-Agent": `frontends-e2e; profile="${origin}/.well-known/ucp"`,
      "Content-Type": "application/json",
      "Idempotency-Key": `rt-${Date.now()}-${++idempotencyCounter}`,
    },
    data: body,
  });
  const text = await response.text();
  expect(
    response.ok(),
    `${method} ${path} answered ${response.status()}: ${text.slice(0, 300)}`,
  ).toBe(true);
  return JSON.parse(text) as T;
}

type Checkout = {
  id: string;
  status: string;
  continue_url?: string;
  line_items?: unknown[];
  order?: { id?: string; permalink_url?: string };
};

test.describe(
  "Agent handoff round trip",
  {
    tag: ["@frontends", "@writes-customer", "@writes-order"],
  },
  () => {
    let skipReason: string | undefined;

    test.beforeAll(async ({ request }) => {
      const home = await request.get("/");
      if (!(home.headers().link ?? "").includes(UCP_LINK)) {
        skipReason = "the handoff is off on this host";
      } else {
        // 404 is a Shopware without the plugin. Anything else is a broken proxy.
        const profile = await request.get("/.well-known/ucp");
        if (profile.status() === 404) {
          skipReason = "the Shopware behind the proxy has no UCP";
        } else {
          const body = (await profile.text()).slice(0, 300);
          expect(
            profile.status(),
            `UCP discovery through the proxy answered ${profile.status()}: ${body}`,
          ).toBe(200);
        }
      }
      if (REQUIRE_UCP) {
        expect(
          skipReason,
          `${skipReason}, and E2E_REQUIRE_UCP=1 says the shop must have UCP`,
        ).toBeUndefined();
      }
    });

    test.beforeEach(({ baseURL }, testInfo) => {
      test.skip(Boolean(skipReason), `${skipReason} (${baseURL})`);
      // Three UCP calls plus a browser checkout do not fit the default.
      testInfo.setTimeout(120_000);
    });

    test("the agent sees the buyer-placed order as completed", async ({
      page,
      request,
      checkoutPage,
      baseURL,
    }) => {
      const origin = new URL(baseURL as string).origin;

      // Agent: find a product, build a cart and a checkout session.
      const search = await ucp<{ products?: { id: string }[] }>(
        request,
        origin,
        "POST",
        "/ucp/v1/catalog/search",
        { query: "ab", limit: 3 },
      );
      const productId = (search.products ?? [])[0]?.id;
      expect(productId, "the catalog search found no product").toBeTruthy();

      const cart = await ucp<{ id: string }>(
        request,
        origin,
        "POST",
        "/ucp/v1/carts",
        { line_items: [{ item: { id: productId }, quantity: 1 }] },
      );
      const created = await ucp<Checkout>(
        request,
        origin,
        "POST",
        "/ucp/v1/checkout-sessions",
        { cart_id: cart.id, line_items: [] },
      );
      expect(created.status).not.toBe("completed");
      const continueUrl = created.continue_url ?? "";
      expect(
        new URL(continueUrl).origin,
        `continue_url points at ${continueUrl}, not at this storefront. Check the sales channel's continue URL template.`,
      ).toBe(origin);

      // Buyer: confirm the handoff, then order as a guest through the UI.
      await page.goto(continueUrl);
      await page.getByRole("button", CONTINUE_BUTTON).click();
      await expect(page).toHaveURL(/\/checkout$/);
      await checkoutPage.fillGuestUserData(
        `e2e ${faker.person.firstName()}`,
        `e2e ${faker.person.lastName()}`,
        uniqueEmail(),
        faker.location.street(),
        faker.location.zipCode(),
        faker.location.city(),
      );
      await checkoutPage.placeOrder();
      await expect(checkoutPage.orderTotal).toHaveCount(1);

      // Agent: the checkout must now read completed and carry the order.
      const after = await ucp<Checkout>(
        request,
        origin,
        "GET",
        `/ucp/v1/checkout-sessions/${created.id}`,
      );
      expect(after.status).toBe("completed");
      expect(
        after.order?.id,
        "the completed checkout carries no order",
      ).toBeTruthy();
      expect(after.order?.permalink_url ?? "").toContain("/account/order/");
      expect(after.line_items?.length ?? 0).toBeGreaterThan(0);
    });
  },
);
