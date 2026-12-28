export default defineNuxtConfig({
  typescript: {
    // `pnpm typecheck` runs TypeScript 7.1, which checks the `.vue` files
    // through this content mapper. pkg-types' `TSConfig` does not list
    // `contentMappers` yet, hence the cast.
    tsConfig: {
      contentMappers: [{ package: "@vue/content-mapper" }],
    } as Record<string, unknown>,
  },
  extends: ["@shopware/composables/nuxt-layer"],

  shopware: {
    // your Shopware 6 instance endpoint and access key
    endpoint: "https://demo-frontends.shopware.store/store-api",
    accessToken: "SWSCBHFSNTVMAWNZDNFKSHLAYW",
  },

  runtimeConfig: {
    public: {
      loginData: {
        // for demo purposes, the customer is logged in automatically, so please adjust the loginData to some of yours customer account
        username: "someemail@demo.com",
        password: "changeme",
      },
      adyenCheckout: {
        environment: "test", // Change to 'live' for the live environment.
        clientKey: "test_FDABHCVU2VFJ7MS36FXHHNJHOQ6FJXY5", // Public key used for client-side authentication: https://docs.adyen.com/development-resources/client-side-authentication
        analytics: {
          enabled: true, // Set to false to not send analytics data to Adyen.
        },
      },
    },
  },

  css: [
    "@unocss/reset/tailwind-compat.css", // needed to reset styles see https://unocss.dev/guide/style-reset (@unocss/reset)
  ],

  modules: ["@unocss/nuxt", "@shopware/nuxt-module"],
  devtools: { enabled: true },
  telemetry: false,
  compatibilityDate: "2024-08-06",
});
