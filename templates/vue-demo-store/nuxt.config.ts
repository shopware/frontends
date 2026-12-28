// https://v3.nuxtjs.org/docs/directory-structure/nuxt.config
const isStackBlitz = process.env.SHOPWARE_STACKBLITZ === "true";

export default defineNuxtConfig({
  extends: ["@shopware/composables/nuxt-layer", "@shopware/cms-base-layer"],
  ...(isStackBlitz ? { devtools: { enabled: false } } : {}),
  runtimeConfig: {
    shopware: {
      /**
       * SSR Shopware Endpoint
       * More here: https://developer.shopware.com/frontends/introduction/templates/custom-vue-project.html#shopware-endpoint-on-the-ssr-mode
       */
      // endpoint: "",
    },
    // public: {
    //   endpoint: "https://demo-frontends.shopware.store/store-api/",
    //   accessToken: "SWSCBHFSNTVMAWNZDNFKSHLAYW",
    //   devStorefrontUrl: "",
    /**
     * Example for API Client configuration.
     */
    //   apiClientConfig: {
    //     headers: {
    //       "global-heder-example": "global-header-example-value",
    //     },
    //   },
    // },
    /**
     * Example for API Client configuration
     *
     */

    // apiClientConfig: {
    //   headers: {
    //     "ssr-heder-example": "ssr-header-example-value",
    //   },
    // },
    public: {
      /**
       * More about this feature you can find here: https://developer.shopware.com/frontends/guides/features/broadcasting.html
       */
      broadcasting: false,
    },
  },
  shopware: {
    accessToken: "SWSCBHFSNTVMAWNZDNFKSHLAYW",
    endpoint: "https://demo-frontends.shopware.store/store-api/",
    devStorefrontUrl: "",
  },
  routeRules: {
    "/": {
      isr: 60 * 60 * 24,
    },
    "/checkout": {
      ssr: false,
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    },
    "/checkout/**": {
      ssr: false,
    },
    "/login": {
      ssr: false,
    },
    "/register": {
      ssr: false,
    },
    "/reset-password": {
      ssr: false,
    },
    "/wishlist": {
      ssr: false,
    },
    "/account": {
      ssr: false,
    },
    "/account/**": {
      ssr: false,
    },
    "/search": {
      ssr: false,
    },
    "/search/**": {
      ssr: false,
    },
    "/**": {
      isr: 60 * 60 * 24,
    },
  },
  /**
   * Commented because of the StackBlitz error
   * Issue: https://github.com/shopware/frontends/issues/88
   */
  typescript: {
    // typeCheck: true,
    strict: true,
    // `pnpm typecheck` runs TypeScript 7.1, which checks the `.vue` files
    // through this content mapper. pkg-types' `TSConfig` does not list
    // `contentMappers` yet, hence the cast.
    tsConfig: {
      contentMappers: [{ package: "@vue/content-mapper" }],
    } as Record<string, unknown>,
  },
  modules: [
    "@vueuse/nuxt",
    "@unocss/nuxt",
    "@shopware/nuxt-module",
    "@nuxtjs/i18n",
  ],
  // resolveComponent targets must be global. Use distinct dirs — Nuxt skips later
  // scans under an already-scanned path, so pattern/ignore on the same folder drops
  // Layout/Checkout/etc. Avoid global:true on every component (INEFFECTIVE_DYNAMIC_IMPORT).
  components: {
    dirs: [
      {
        // SEO page resolver targets: FrontendDetailPage, FrontendLandingPage, ...
        path: "~/components/global",
        pathPrefix: false,
        global: true,
        priority: 2,
      },
      {
        // Keep Errors* names used by resolveComponent / error.vue.
        path: "~/components/errors",
        prefix: "Errors",
        pathPrefix: false,
        global: true,
        priority: 2,
      },
      {
        // Custom / override CMS blocks & elements (CmsBlock*, CmsElement*, ...).
        path: "~/components/cms",
        pathPrefix: false,
        global: true,
        priority: 2,
      },
      {
        path: "~/components",
        priority: 2,
      },
    ],
  },
  vueuse: {
    ssrHandlers: true,
  },
  nitro: {
    compressPublicAssets: true,
  },
  unocss: {
    // for presets, theme config, ... look at the uno.config.ts file
    nuxtLayers: true,
  },
  css: [
    "@unocss/reset/tailwind-compat.css", // needed to reset styles see https://unocss.dev/guide/style-reset (@unocss/reset)
  ],
  router: {
    options: {
      linkActiveClass: "link-active",
      linkExactActiveClass: "link-exact-active text-primary",
    },
  },
  i18n: {
    strategy: "prefix_except_default",
    defaultLocale: "en-GB",
    detectBrowserLanguage: false,
    langDir: "./src/langs/",
    vueI18n: "./config",
    locales: [
      {
        code: "en-GB",
        language: "en-GB",
        file: "en-GB.ts",
      },
      {
        code: "pl-PL",
        language: "pl-PL",
        file: "pl-PL.ts",
      },
      {
        code: "testde",
        language: "de-DE",
        file: "de-DE.ts",
        localeId: "c19b753b5f2c4bea8ad15e00027802d4",
      },
    ],
  },
  telemetry: false,
  experimental: {
    payloadExtraction: false,
  },
});
