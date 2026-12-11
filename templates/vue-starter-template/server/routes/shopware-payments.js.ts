const PUBLISHED_SCRIPT_URL =
  "https://headless.shopware-payments.services.shopware.io/headless/v1/shopware-payments.js";

/**
 * Serves the published headless script from this origin. The library sends
 * Shopware Payments API calls to the script origin, so a local server is
 * reachable only when the script is loaded from here. Absent unless
 * NUXT_SHOPWARE_PAYMENTS_API_ORIGIN is set.
 */
export default defineEventHandler(async (event) => {
  const origin = useRuntimeConfig(event).shopwarePayments?.apiOrigin;
  if (!origin) {
    throw createError({ statusCode: 404, statusMessage: "Not found" });
  }

  const script = await $fetch<string>(PUBLISHED_SCRIPT_URL, {
    responseType: "text",
  });
  setResponseHeader(event, "content-type", "text/javascript; charset=utf-8");
  setResponseHeader(event, "cache-control", "no-store");
  return script;
});
