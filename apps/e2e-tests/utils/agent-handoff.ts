import { type APIRequestContext, expect } from "@playwright/test";

const UCP_LINK = '</.well-known/ucp>; rel="service-meta"';

/**
 * The Link header is the public sign that the handoff is on. It is also the
 * app's own word, so a run that knows the answer sets E2E_HANDOFF_ENABLED to
 * "true" or "false". A switch that never reached the app then fails here
 * instead of passing by skipping.
 */
export async function isHandoffEnabled(request: APIRequestContext) {
  const home = await request.get("/");
  const enabled = (home.headers().link ?? "").includes(UCP_LINK);
  const expected = process.env.E2E_HANDOFF_ENABLED;
  if (expected) {
    expect(
      enabled,
      `E2E_HANDOFF_ENABLED=${expected}, but the storefront answers as if the handoff is ${enabled ? "on" : "off"}`,
    ).toBe(expected === "true");
  }

  return enabled;
}

/**
 * Why the UCP specs cannot run against this storefront, or undefined when
 * they can. Set E2E_REQUIRE_UCP=1 when the shop under test must have UCP. A
 * skip then becomes a failure, so a misconfigured shop cannot pass by skipping.
 */
export async function ucpSkipReason(request: APIRequestContext) {
  let skipReason: string | undefined;

  if (!(await isHandoffEnabled(request))) {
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
  if (process.env.E2E_REQUIRE_UCP === "1") {
    expect(
      skipReason,
      `${skipReason}, and E2E_REQUIRE_UCP=1 says the shop must have UCP`,
    ).toBeUndefined();
  }

  return skipReason;
}
