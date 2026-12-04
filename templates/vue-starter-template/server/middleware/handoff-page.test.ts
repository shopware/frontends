import * as h3 from "h3";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as agenticHandoff from "../utils/agenticHandoff";

const HOST = "shop.example.com";
const config = {
  agenticHandoff: { shopwareOrigin: "", storefrontHosts: HOST },
  public: { agenticHandoff: { enabled: true } },
};

for (const name of [
  "defineEventHandler",
  "createError",
  "setResponseHeaders",
  "getRequestHost",
] as const) {
  vi.stubGlobal(name, h3[name]);
}
for (const [name, helper] of Object.entries(agenticHandoff)) {
  vi.stubGlobal(name, helper);
}
vi.stubGlobal("useRuntimeConfig", () => config);

const { default: handoffPage } = await import("./handoff-page");
const handle = h3.toWebHandler(
  h3
    .createApp()
    .use(handoffPage)
    .use(h3.defineEventHandler(() => "page")),
);

function open(path: string, headers: Record<string, string> = {}) {
  return handle(
    new Request(`https://${HOST}${path}`, {
      headers: { host: HOST, ...headers },
    }),
  );
}

beforeEach(() => {
  config.public.agenticHandoff.enabled = true;
});

describe("handoff-page", () => {
  it("sets the page headers on the canonical path and under a locale prefix", async () => {
    for (const path of [
      "/checkout/continue/0123456789abcdef0123456789abcdef",
      "/de-DE/checkout/continue/0123456789abcdef0123456789abcdef",
    ]) {
      const response = await open(path);

      expect(response.status, path).toBe(200);
      expect(response.headers.get("cache-control"), path).toBe(
        "no-store, private",
      );
      expect(response.headers.get("referrer-policy"), path).toBe(
        "strict-origin",
      );
      expect(response.headers.get("x-robots-tag"), path).toBe(
        "noindex, nofollow",
      );
    }
  });

  it("leaves other pages alone", async () => {
    config.public.agenticHandoff.enabled = false;

    for (const path of [
      "/",
      "/checkout/cart",
      "/checkout/continue",
      "/de-DE/shop/checkout/continue/0123456789abcdef0123456789abcdef",
    ]) {
      const response = await open(path);

      expect(response.status, path).toBe(200);
      expect(response.headers.get("referrer-policy"), path).toBeNull();
    }
  });

  it("does not exist while the handoff is off", async () => {
    config.public.agenticHandoff.enabled = false;

    const response = await open(
      "/checkout/continue/0123456789abcdef0123456789abcdef",
    );

    expect(response.status).toBe(404);
  });

  it("does not exist on a host that is not the shop's", async () => {
    const response = await open(
      "/checkout/continue/0123456789abcdef0123456789abcdef",
      { "x-forwarded-host": "other.example.com" },
    );

    expect(response.status).toBe(404);
  });
});
