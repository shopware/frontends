import type { ShopwarePaymentsClient } from "./shopware-payments";

// These values are the shopper's current Store API session.
// Call init() again when the token, currency, or sales channel changes,
// and render into new elements.
const shopwarePayments: ShopwarePaymentsClient =
  await window.ShopwarePayments.init({
    // Shopware base URL, including a language prefix or subdirectory.
    // It must not end in /store-api: the library appends that path itself.
    storefrontUrl: "https://shop.example/en",
    salesChannelId: "SALES_CHANNEL_ID",
    storeApi: {
      accessKey: "SWSC_ACCESS_KEY",
      contextToken: "CONTEXT_TOKEN",
    },
    currencyCode: "EUR",
    // Required here, or as data-shop-id on the library script.
    shopId: "YOUR_SHOP_ID",
  });

export { shopwarePayments };
