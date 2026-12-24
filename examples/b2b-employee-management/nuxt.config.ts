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
  compatibilityDate: "2024-04-03",
  devtools: { enabled: true },
  modules: ["@shopware/nuxt-module", "@unocss/nuxt", "nuxt-toast"],
  shopware: {
    accessToken: "SWSCBHFSNTVMAWNZDNFKSHLAYW",
    endpoint: "https://demo-frontends.shopware.store/store-api/",
    devStorefrontUrl: "",
  },
  ssr: false,
  experimental: { appManifest: false },
});
