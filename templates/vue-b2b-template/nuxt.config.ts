export default defineNuxtConfig({
  extends: ["../vue-starter-template"],
  compatibilityDate: "2025-12-05",
  runtimeConfig: {
    public: {
      shopware: {
        accessToken: "SWSC05VAEYVJ32LRHG7ROHK3TS",
        devStorefrontUrl: "https://demo-frontends.shopware.store/b2b-template",
        cacheableReads: false,
      },
    },
  },
  css: ["@fontsource-variable/archivo/wdth.css", "~/assets/css/b2b.css"],
  i18n: {
    langDir: "./src/langs/",
    locales: [
      { code: "en-GB", language: "en-GB", file: "en-GB.ts" },
      { code: "pl-PL", language: "pl-PL", file: "pl-PL.ts" },
      { code: "de-DE", language: "de-DE", file: "de-DE.ts" },
    ],
  },
  components: [
    { path: "~/components/global", pathPrefix: false, global: true },
    { path: "~/components/cms", pathPrefix: false, global: true },
    "~/components",
  ],
  routeRules: {
    "/**": {
      isr: false,
      headers: {
        "Cache-Control": "private, no-store",
        "Surrogate-Control": "no-store",
      },
    },
    "/_nuxt/**": {
      headers: {
        "Surrogate-Control": "max-age=86400, stale-while-revalidate=86400",
      },
    },
  },
});
