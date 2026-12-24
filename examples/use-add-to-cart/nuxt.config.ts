// https://nuxt.com/docs/api/configuration/nuxt-config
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
  modules: ["@shopware/nuxt-module", "@unocss/nuxt"],
  shopware: {
    endpoint: "https://demo-frontends.shopware.store/store-api/",
    accessToken: "SWSCBHFSNTVMAWNZDNFKSHLAYW",
  },
  css: [
    "@unocss/reset/tailwind-compat.css", // needed to reset styles see https://unocss.dev/guide/style-reset (@unocss/reset)
  ],
  devtools: { enabled: true },
});
