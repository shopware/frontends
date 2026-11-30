---
"@shopware/nuxt-module": patch
"@shopware/cms-base-layer": patch
"vue-starter-template": patch
---

Declare the packages that shipped sources import, so a scaffolded template passes `pnpm run typecheck`.

These packages ship source files that your project typechecks. Everything those sources import has to be a real dependency, `@types/*` included.

- `@shopware/nuxt-module` now depends on `@types/js-cookie`. It ships `plugin.ts`, which imports `js-cookie`.
- `@shopware/cms-base-layer` now depends on `@types/three`, which was a devDependency. The layer ships `app/components/SwMedia3D.vue`, which imports `three`.
- `@shopware/cms-base-layer` also declares `defu` and `@tresjs/core` now. Shipped components import both, but neither was declared. They resolved only through other packages.
- `vue-starter-template` now declares `@nuxt/kit`, which its `nuxt.config.ts` imports for `createResolver`. This also removes the `WARN [NUXT_B5023]` jiti fallback on every config load.

The monorepo hid all of this. pnpm hoisted the types from unrelated workspace members, and TypeScript found them by walking up. A scaffolded project has nothing to hoist.
