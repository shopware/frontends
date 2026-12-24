// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["@unocss/nuxt"],
  typescript: {
    // `pnpm typecheck` runs TypeScript 7.1, which checks the `.vue` files
    // through this content mapper. pkg-types' `TSConfig` does not list
    // `contentMappers` yet, hence the cast.
    tsConfig: {
      contentMappers: [{ package: "@vue/content-mapper" }],
    } as Record<string, unknown>,
    strict: true,
  },
  vite: {
    build: {
      minify: false,
      sourcemap: false,
    },
  },
  devtools: {
    enabled: false,
  },
  sourcemap: {
    server: false,
    client: false,
  },
  components: {
    dirs: ["~/components"],
    global: true,
  },
  telemetry: false,
});
