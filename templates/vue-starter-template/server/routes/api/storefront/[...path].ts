/**
 * Forwards Shopware Payments storefront calls to the local server named by
 * NUXT_SHOPWARE_PAYMENTS_API_ORIGIN. The headless library calls this path on
 * the same origin as its script.
 */
export default defineEventHandler((event) => {
  const origin = useRuntimeConfig(event).shopwarePayments?.apiOrigin?.replace(
    /\/$/,
    "",
  );
  if (!origin) {
    throw createError({ statusCode: 404, statusMessage: "Not found" });
  }

  return proxyRequest(event, `${origin}${event.path}`);
});
