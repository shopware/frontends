---
"@shopware/api-client": patch
"@shopware/nuxt-module": patch
"@shopware/cms-base-layer": patch
"vue-starter-template": patch
---

Declare the packages that shipped files import, so a scaffolded template installs and typechecks.

These packages ship files that your project resolves and typechecks. Everything those files import has to be a real dependency, `@types/*` included.

- `@shopware/api-client` now depends on `fflate`. It was a devDependency, but `build.config.ts` keeps `fflate` external, so the published `dist/helpers.mjs` imports it at runtime. Without the declaration, `import("@shopware/api-client/helpers")` fails with `ERR_MODULE_NOT_FOUND`. This hit any project that calls `encodeForQuery` and had no `fflate` of its own.
- `@shopware/nuxt-module` now depends on `@types/js-cookie`. It ships `plugin.ts`, which imports `js-cookie`.
- `@shopware/cms-base-layer` now depends on `@types/three`, pinned to `0.185.4` to match `three@0.185.1`. It was a devDependency before. The layer ships `app/components/SwMedia3D.vue`, which imports `three`.
- `@shopware/cms-base-layer` also declares `defu` and `@tresjs/core` now. Shipped components import both, but neither was declared. They resolved only through other packages. `@tresjs/nuxt` is pinned exactly too, so all three TresJS packages move together.
- `@shopware/cms-base-layer` no longer imports types from `rollup` in its shipped `nuxt.config.ts`. The `onwarn` hook gets the same types from Nuxt, so the import was dropped. `NuxtConfig` now comes from `nuxt/config`, like in `@shopware/composables`.
- `vue-starter-template` now declares `@nuxt/kit` and `defu`. Its `nuxt.config.ts` imports `createResolver`, and `app/composables/useProductJsonLD.ts` imports `defu`. Declaring `@nuxt/kit` also removes the `WARN [NUXT_B5023]` jiti fallback on every config load.

The monorepo hid all of this. pnpm hoisted the missing packages from unrelated workspace members, and TypeScript found them by walking up. A scaffolded project has nothing to hoist.
