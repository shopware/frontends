import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";

import type {
  APIRequestContext,
  APIResponse,
  BrowserContext,
} from "@playwright/test";

import { expect, test } from "../../fixtures";
import { registerCustomer } from "../../utils/store-api";

const CONTINUE = "/checkout/continue/";
const UCP_LINK = '</.well-known/ucp>; rel="service-meta"';
const SAME_ORIGIN = { "sec-fetch-site": "same-origin" };
// A valid shape the backend has never seen, so it answers with an empty cart.
const UNKNOWN_TOKEN = "e2eHandoffUnknownToken0000000001";

/**
 * A throttled Store API answer is a 502 from the page or a 303 to the cart
 * with handoff=error from the route. The shared demo backend rate-limits, so
 * wait it out like the sitemap spec does.
 */
const ERROR_LOCATION = "/checkout/cart?handoff=error";
async function postWhenNotThrottled(
  request: APIRequestContext,
  url: string,
  headers: Record<string, string>,
) {
  let response: APIResponse | undefined;
  await expect(async () => {
    response = await request.post(url, { headers, maxRedirects: 0 });
    const throttled =
      [429, 502].includes(response.status()) ||
      (response.status() === 303 &&
        response.headers().location === ERROR_LOCATION);
    expect(throttled, `${url} answered ${response.status()}`).toBe(false);
  }).toPass({ intervals: [5_000, 10_000, 20_000], timeout: 45_000 });
  return response as APIResponse;
}

/**
 * Playwright and the URL parser normalise "%2e%2e" to ".." before sending.
 * Only a raw request shows what the server does with such a path.
 */
function rawGet(baseURL: string, rawPath: string) {
  const base = new URL(baseURL);
  const request = base.protocol === "https:" ? httpsRequest : httpRequest;
  return new Promise<{ status: number; contentType: string }>(
    (resolve, reject) => {
      request(
        { host: base.hostname, port: base.port, path: rawPath, method: "GET" },
        (response) => {
          response.resume();
          response.on("end", () =>
            resolve({
              status: response.statusCode ?? 0,
              contentType: String(response.headers["content-type"] ?? ""),
            }),
          );
        },
      )
        .on("error", reject)
        .end();
    },
  );
}

async function sessionToken(context: BrowserContext) {
  const cookies = await context.cookies();
  return cookies.find((cookie) => cookie.name === "sw-context-token")?.value;
}

// The app sets the cookie once its first context call has answered.
async function waitForSession(context: BrowserContext) {
  await expect
    .poll(() => sessionToken(context), { timeout: 30_000 })
    .toBeTruthy();
  return sessionToken(context);
}

test.describe("Agent checkout handoff", { tag: "@frontends" }, () => {
  let enabled = false;

  test.beforeAll(async ({ request }) => {
    // The Link header is the public sign that the handoff is on.
    const home = await request.get("/");
    enabled = (home.headers().link ?? "").includes(UCP_LINK);
  });

  test("the continue page and route exist only while the handoff is on", async ({
    request,
  }) => {
    const page = await request.get(`${CONTINUE}${UNKNOWN_TOKEN}`, {
      maxRedirects: 0,
    });
    expect(page.status()).toBe(enabled ? 200 : 404);
    if (enabled) {
      // The page is client-rendered, so the server sets these.
      expect(page.headers()["referrer-policy"]).toBe("strict-origin");
      expect(page.headers()["x-robots-tag"]).toBe("noindex, nofollow");
      expect(page.headers()["cache-control"]).toContain("no-store");
      expect(page.headers()["surrogate-control"]).toBe("no-store");
    }

    const localized = await request.get(`/de-DE${CONTINUE}${UNKNOWN_TOKEN}`, {
      maxRedirects: 0,
    });
    expect(localized.status()).toBe(enabled ? 200 : 404);
    if (enabled) {
      expect(localized.headers()["referrer-policy"]).toBe("strict-origin");
      expect(localized.headers()["cache-control"]).toContain("no-store");
      expect(localized.headers()["surrogate-control"]).toBe("no-store");
    }

    const adopt = await request.post(`${CONTINUE}not-a-token`, {
      headers: SAME_ORIGIN,
      maxRedirects: 0,
    });
    expect(adopt.status()).toBe(enabled ? 303 : 404);
  });

  test("a traversal path under /ucp/ is not proxied", async ({ baseURL }) => {
    const response = await rawGet(
      baseURL as string,
      "/ucp/%2e%2e/api/_info/version",
    );
    expect(response.status).toBe(404);
    expect(response.contentType).toContain("text/html");
  });

  test("a cross-site post cannot adopt a token", async ({ request }) => {
    test.skip(!enabled, "the handoff is off on this host");
    const response = await request.post(`${CONTINUE}${UNKNOWN_TOKEN}`, {
      headers: { "sec-fetch-site": "cross-site" },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(403);
    expect(response.headers()["set-cookie"] ?? "").not.toContain(
      "sw-context-token",
    );
  });

  test("a form post without Sec-Fetch-Site is judged by its Origin", async ({
    request,
    baseURL,
  }) => {
    test.skip(!enabled, "the handoff is off on this host");
    const origin = new URL(baseURL ?? "").origin;
    const own = await request.post(`${CONTINUE}not-a-token`, {
      headers: { origin },
      maxRedirects: 0,
    });
    expect(own.status()).toBe(303);
    expect(own.headers().location).toBe("/checkout/cart?handoff=invalid");

    // What a no-referrer page would send, and what a foreign site sends.
    const foreign = await request.post(`${CONTINUE}not-a-token`, {
      headers: { origin: "null" },
      maxRedirects: 0,
    });
    expect(foreign.status()).toBe(403);
  });

  test("a malformed token is never adopted", async ({ request }) => {
    test.skip(!enabled, "the handoff is off on this host");
    const response = await request.post(`${CONTINUE}not-a-token`, {
      headers: SAME_ORIGIN,
      maxRedirects: 0,
    });
    expect(response.status()).toBe(303);
    expect(response.headers().location).toBe("/checkout/cart?handoff=invalid");
    expect(response.headers()["set-cookie"] ?? "").not.toContain(
      "sw-context-token",
    );
  });

  test("an unknown token is not adopted", async ({ request }) => {
    test.skip(!enabled, "the handoff is off on this host");
    const response = await postWhenNotThrottled(
      request,
      `${CONTINUE}${UNKNOWN_TOKEN}`,
      SAME_ORIGIN,
    );
    expect(response.status()).toBe(303);
    expect(response.headers().location).toBe(
      "/checkout/cart?handoff=unavailable",
    );
    expect(response.headers()["set-cookie"] ?? "").not.toContain(
      "sw-context-token",
    );
  });

  test(
    "a signed-in session's token is never adopted",
    {
      tag: "@writes-customer",
    },
    async ({ page, request, storeApi }) => {
      test.skip(!enabled, "the handoff is off on this host");
      // A customer's session with a cart, built over the Store API the way a
      // planted link would be. Adopting it would sign the buyer in there.
      await page.goto("/");
      await expect.poll(() => storeApi.value, { timeout: 30_000 }).toBeTruthy();
      const customer = await registerCustomer(page, storeApi);
      const { endpoint, accessKey } = storeApi.value as {
        endpoint: string;
        accessKey: string;
      };
      const headers = { "sw-access-key": accessKey };

      const login = await page.request.post(`${endpoint}/account/login`, {
        headers,
        data: { username: customer.email, password: customer.password },
      });
      expect(login.ok(), `login answered ${login.status()}`).toBe(true);
      const token = login.headers()["sw-context-token"] ?? "";
      expect(token).toMatch(/^[A-Za-z0-9]{32}$/);

      const products = await page.request.post(`${endpoint}/product`, {
        headers,
        data: {
          limit: 1,
          // A leaf product: a parent with variants cannot go into a cart.
          filter: [
            { type: "equals", field: "available", value: true },
            { type: "equals", field: "childCount", value: 0 },
          ],
        },
      });
      const productId = (
        (await products.json()) as { elements?: { id: string }[] }
      ).elements?.[0]?.id;
      expect(productId, "no available product to add").toBeTruthy();
      const cart = await page.request.post(
        `${endpoint}/checkout/cart/line-item`,
        {
          headers: { ...headers, "sw-context-token": token },
          data: {
            items: [{ type: "product", referencedId: productId, quantity: 1 }],
          },
        },
      );
      expect(
        ((await cart.json()) as { lineItems?: unknown[] }).lineItems?.length,
      ).toBe(1);

      const response = await postWhenNotThrottled(
        request,
        `${CONTINUE}${token}`,
        SAME_ORIGIN,
      );
      expect(response.status()).toBe(303);
      expect(response.headers().location).toBe(
        "/checkout/cart?handoff=unavailable",
      );
      expect(response.headers()["set-cookie"] ?? "").not.toContain(
        "sw-context-token",
      );
    },
  );

  test("the page sends a malformed token to the cart", async ({ page }) => {
    test.skip(!enabled, "the handoff is off on this host");
    await page.goto(`${CONTINUE}not-a-token`);
    await expect(
      page.getByText("This checkout link is not valid."),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/checkout\/cart$/);
    await expect(
      page.getByRole("button", { name: "Continue with this cart" }),
    ).toHaveCount(0);
  });

  test("keeping the cart leaves the session as it was", async ({ page }) => {
    test.skip(!enabled, "the handoff is off on this host");
    await page.goto("/");
    const before = await waitForSession(page.context());

    await page.goto(`${CONTINUE}${UNKNOWN_TOKEN}`);
    await expect(
      page.getByRole("button", { name: "Continue with this cart" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Keep my cart" }).click();
    await expect(page).toHaveURL(/\/checkout\/cart$/);
    expect(await sessionToken(page.context())).toBe(before);
  });

  test("a dead link leaves the session as it was", async ({ page }) => {
    test.skip(!enabled, "the handoff is off on this host");
    await page.goto("/");
    const before = await waitForSession(page.context());

    await page.goto(`${CONTINUE}${UNKNOWN_TOKEN}`);
    await page.getByRole("button", { name: "Continue with this cart" }).click();
    await expect(
      page.getByText(
        "The checkout from your AI assistant is no longer available",
        {
          exact: false,
        },
      ),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/checkout\/cart$/);
    expect(await sessionToken(page.context())).toBe(before);
  });

  test("the redirects keep the language of the confirm page", async ({
    page,
    request,
  }) => {
    test.skip(!enabled, "the handoff is off on this host");
    const response = await request.post(`${CONTINUE}not-a-token`, {
      headers: SAME_ORIGIN,
      form: { locale: "de-DE" },
      maxRedirects: 0,
    });
    expect(response.headers().location).toBe(
      "/de-DE/checkout/cart?handoff=invalid",
    );

    // The page sends its own locale with the form.
    await page.goto(`/de-DE${CONTINUE}${UNKNOWN_TOKEN}`);
    await page.locator('form[method="post"] button[type="submit"]').click();
    await expect(page).toHaveURL(/\/de-DE\/checkout\/cart$/);
  });

  test("the cart explains a rejected link and cleans the URL", async ({
    page,
  }) => {
    test.skip(!enabled, "the handoff is off on this host");
    await page.goto("/checkout/cart?handoff=invalid");
    await expect(
      page.getByText("This checkout link is not valid."),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/checkout\/cart$/);
  });

  test("the cart ignores the parameter while the handoff is off", async ({
    page,
  }) => {
    test.skip(enabled, "the handoff is on on this host");
    await page.goto("/checkout/cart?handoff=invalid");
    // The notice is shown on mount, so wait until the app runs in the browser.
    await waitForSession(page.context());
    await expect(
      page.getByText("This checkout link is not valid."),
    ).toHaveCount(0);
    await expect(page).toHaveURL(/\/checkout\/cart\?handoff=invalid$/);
  });
});
