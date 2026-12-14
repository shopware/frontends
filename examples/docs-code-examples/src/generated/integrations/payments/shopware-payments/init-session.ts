import type { ShopwarePaymentsClient } from "./shopware-payments";

// For a page that runs on the Shopware storefront session.
// The shop reads the context from the session cookie, so no token is passed.
const shopwarePayments: ShopwarePaymentsClient =
  await window.ShopwarePayments.init({
    // Has to be on the page's own origin. The cookie is sent nowhere else.
    storefrontUrl: window.location.origin,
    salesChannelId: "SALES_CHANNEL_ID",
    storeApi: {
      accessKey: "SWSC_ACCESS_KEY",
      contextSource: "session",
    },
    currencyCode: "EUR",
    // Required here, or as data-shop-id on the library script.
    shopId: "YOUR_SHOP_ID",
  });

export { shopwarePayments };
