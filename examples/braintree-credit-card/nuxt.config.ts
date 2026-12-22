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
  modules: ["@unocss/nuxt", "@shopware/nuxt-module"],
  shopware: {
    // Shopware 6 instance with Braintree app installed
    endpoint: "https://demo-frontends.shopware.store/store-api",
    accessToken: "SWSCBHFSNTVMAWNZDNFKSHLAYW",
  },
  runtimeConfig: {
    public: {
      loginData: {
        // Demo customer credentials - adjust to your test account
        username: "",
        password: "",
      },
    },
  },
  css: ["@unocss/reset/tailwind-compat.css"],
  devtools: { enabled: true },
  telemetry: false,
  compatibilityDate: "2024-08-06",
  vite: {
    build: {
      // braintree-web-drop-in alone is ~685 kB minified.
      chunkSizeWarningLimit: 700,
    },
  },
});
