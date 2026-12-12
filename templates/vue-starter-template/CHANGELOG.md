# vue-starter-template

## 0.2.1

### Patch Changes

- [#2912](https://github.com/shopware/frontends/pull/2912) [`c1a1dfb`](https://github.com/shopware/frontends/commit/c1a1dfb492e2b2ad448fb890b83c6f3a65016071) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - The product listing grid now carries `data-testid="listing-results"` and echoes the listing response on it: `data-sorting` holds the applied sorting, `data-manufacturer` and `data-properties` hold the applied filter ids joined with `|`. The values come from the Store API response (`sorting` and `currentFilters`), not from the URL, so e2e tests can wait until the listing reflects a filter or sort without watching network traffic. This covers the CMS product listing and the search page in both starter templates.

- [#2936](https://github.com/shopware/frontends/pull/2936) [`f224dc5`](https://github.com/shopware/frontends/commit/f224dc517e6ad71a97ee66313eb2a3f167692062) Thanks [@mkucmus](https://github.com/mkucmus)! - Declare the packages that shipped files import, so a scaffolded template installs and typechecks.

  These packages ship files that your project resolves and typechecks. Everything those files import has to be a real dependency, `@types/*` included.

  - `@shopware/api-client` now depends on `fflate`. It was a devDependency, but `build.config.ts` keeps `fflate` external, so the published `dist/helpers.mjs` imports it at runtime. Without the declaration, `import("@shopware/api-client/helpers")` fails with `ERR_MODULE_NOT_FOUND`. This hit any project that calls `encodeForQuery` and had no `fflate` of its own.
  - `@shopware/nuxt-module` now depends on `@types/js-cookie`. It ships `plugin.ts`, which imports `js-cookie`.
  - `@shopware/cms-base-layer` now depends on `@types/three`, pinned to `0.185.4` to match `three@0.185.1`. It was a devDependency before. The layer ships `app/components/SwMedia3D.vue`, which imports `three`.
  - `@shopware/cms-base-layer` also declares `defu` and `@tresjs/core` now. Shipped components import both, but neither was declared. They resolved only through other packages. `@tresjs/nuxt` is pinned exactly too, so all three TresJS packages move together.
  - `@shopware/cms-base-layer` no longer imports types from `rollup` in its shipped `nuxt.config.ts`. The `onwarn` hook gets the same types from Nuxt, so the import was dropped. `NuxtConfig` now comes from `nuxt/config`, like in `@shopware/composables`.
  - `vue-starter-template` now declares `@nuxt/kit` and `defu`. Its `nuxt.config.ts` imports `createResolver`, and `app/composables/useProductJsonLD.ts` imports `defu`. Declaring `@nuxt/kit` also removes the `WARN [NUXT_B5023]` jiti fallback on every config load.

  The monorepo hid all of this. pnpm hoisted the missing packages from unrelated workspace members, and TypeScript found them by walking up. A scaffolded project has nothing to hoist.

## 0.2.0

### Minor Changes

- [#2875](https://github.com/shopware/frontends/pull/2875) [`fa598c8`](https://github.com/shopware/frontends/commit/fa598c84e4d72ff4b7dc50547ea2412bc424b491) Thanks [@mateuszfl](https://github.com/mateuszfl)! - Resolve the technical URL of a standalone CMS layout, `/page/cms/<id>` (Shopware's `frontend.cms.page.full` route). Layouts that are not assigned to a category or landing page, like the legal pages from the basic information settings, have no SEO URL, and Shopware links them by this path, for example in `llms.txt` served through `/store-api/sales-channel-file/{fileName}`. `getRouteFromPathInfo` and `isTechnicalPath` now recognise the `/page/cms/` prefix, and `vue-starter-template` renders it with the new global `FrontendCmsPageFull` component, which loads the layout from `readCms post /cms/{id}` and marks the page `noindex`.

### Patch Changes

- [#2825](https://github.com/shopware/frontends/pull/2825) [`0b5de57`](https://github.com/shopware/frontends/commit/0b5de57fe1149212fd7274b6f530495a245742b5) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - Add `data-testid` and `data-*` state attributes to the wishlist toggle, variant options, sort dropdown, pagination and top navigation, so e2e tests no longer depend on translated text or CSS classes. Sort options are now `menuitemradio` items with `aria-checked`, so screen readers announce the active sort.

- [#2835](https://github.com/shopware/frontends/pull/2835) [`22c1b4f`](https://github.com/shopware/frontends/commit/22c1b4fb2a34e351ff4e84e7f198cfc306f9fb5f) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - Support Nuxt 4.6. `@shopware/nuxt-module` and `@shopware/cms-base-layer` now depend on `@nuxt/kit` 4.6.1, and the Nuxt plugin types `ssrContext.event` from `NuxtSSRContext`, so it type-checks on both Nuxt 4.5 and 4.6. The Nuxt templates require Node `^22.22.3 || ^24.15.0 || >=26.0.0`, the range Nuxt 4.6 supports. `@shopware/unocss-design-tokens-layer` no longer re-exports its generated `.nuxt/imports` from `index.d.ts`, which pulled server routes into the shared type context of apps extending the layer.

- [#2834](https://github.com/shopware/frontends/pull/2834) [`2d3987c`](https://github.com/shopware/frontends/commit/2d3987c201db2f437af2785eed7948e958399cda) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - Give the Guided setup banner `<aside>` an accessible name and translate the CMS sidebar label, using the new `layout.ariaLabels.guidedSetup` and `layout.ariaLabels.contentSidebar` keys in en-GB, de-DE and pl-PL, so the category page passes the axe `landmark-unique` rule.

- [#2851](https://github.com/shopware/frontends/pull/2851) [`43a035f`](https://github.com/shopware/frontends/commit/43a035fa60a73f554ac4de9da7abd6fce9892288) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - `useCmsHead` reads the entity's title and meta fields with `getCmsMeta` from `@shopware/helpers` instead of the deprecated `useCmsMeta`, and the demo store's listing filters build the query with `getListingFiltersQuery` instead of the deprecated `useListing().filtersToQuery`. The rendered head tags and URLs are unchanged.

## 0.1.4

### Patch Changes

- [#2724](https://github.com/shopware/frontends/pull/2724) [`c78188a`](https://github.com/shopware/frontends/commit/c78188ac6c95ae19b070f5ea3361a60f21dff281) Thanks [@patzick](https://github.com/patzick)! - Fix starter checkout guest orders and client-side validation

  Checkout now validates email and address on submit even when the fields were never focused, so an empty form no longer hits the Store API. Guest checkout is the default again, with a "Continue as guest" control after "Create customer account", zip/state rules, and a single "Confirm and place order" action that creates the guest session then the order.

  Point `devStorefrontUrl` at `https://demo-frontends.shopware.store/figma`, the only domain listed for the demo sales channel. Guest register still needs a URL that exists under **Sales Channel → Domains**; `getStorefrontUrl()` now falls back to a domain from the session context when the preferred URL is not listed, so checkout can reach `POST /checkout/order`.

## 0.1.3

### Patch Changes

- [#2571](https://github.com/shopware/frontends/pull/2571) [`c64ae1c`](https://github.com/shopware/frontends/commit/c64ae1c6e2d11e33bd52df4b55177cc26b646433) Thanks [@patzick](https://github.com/patzick)! - Show the category a shopper came from in product breadcrumbs, while direct product links continue to use the default category.

- [#2538](https://github.com/shopware/frontends/pull/2538) [`b4c409c`](https://github.com/shopware/frontends/commit/b4c409c35f103656f1972d67133380ef04f92f1d) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - Add `FormCountrySearchSelect`, a searchable country picker with flag icons, paginated Store API loading, keyboard navigation, and single-country mode. Use it in registration, account address, checkout, and `CountryStateInput`, and require the state field only when the selected country has states.

- [#2568](https://github.com/shopware/frontends/pull/2568) [`6315350`](https://github.com/shopware/frontends/commit/6315350add0464abef153343897d42f5808f2003) Thanks [@patzick](https://github.com/patzick)! - Load category and product breadcrumbs after hydration so they no longer block the primary SSR response. Abort stale breadcrumb requests during navigation and animate the complete breadcrumb trail as a single transition while reserving its row height to avoid layout shifts.

## 0.1.2

### Patch Changes

- [#2470](https://github.com/shopware/frontends/pull/2470) [`bc8a57a`](https://github.com/shopware/frontends/commit/bc8a57ac7cada68234267e9b17e00b71569a0cb2) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - Add a currency switcher to the starter template meta navigation. The switcher loads available Store API currencies, updates the Shopware session context, refreshes the cart, and reloads the storefront data so prices use the selected currency.

- [#2510](https://github.com/shopware/frontends/pull/2510) [`6f063bc`](https://github.com/shopware/frontends/commit/6f063bcf3dac1e9582a952b86eb588735f80d1e0) Thanks [@patzick](https://github.com/patzick)! - Migrate template linting and formatting from Biome to Oxlint and Oxfmt.

## 0.1.1

### Patch Changes

- [#2371](https://github.com/shopware/frontends/pull/2371) [`33e0c69`](https://github.com/shopware/frontends/commit/33e0c69afc3de854733ab61f866ba65cce1489f6) Thanks [@patzick](https://github.com/patzick)! - Fix catch-all page resolution for technical Shopware routes and serve Nuxt dev's
  `/dev-sw.js` request as a static asset in the Nuxt templates.

- [#2435](https://github.com/shopware/frontends/pull/2435) [`b8c0091`](https://github.com/shopware/frontends/commit/b8c00913c3afb5e1e63de9565105f8f8e3bf299f) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - Remove the extra newsletter status call after subscribing on the account overview now that `useNewsletter` syncs from the API response.

- [#2406](https://github.com/shopware/frontends/pull/2406) [`df93461`](https://github.com/shopware/frontends/commit/df93461434cb79ec9d722cdbd42a37a9af07fb03) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - Extend `@shopware/unocss-design-tokens-layer` in `nuxt.config.ts`, add the workspace dependency, simplify `uno.config.ts` to build on the shared token layer, and document the layered UnoCSS setup in the README.

- [#2447](https://github.com/shopware/frontends/pull/2447) [`8fb3fb0`](https://github.com/shopware/frontends/commit/8fb3fb05d925408be825f209f871026636b95d50) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - Use product Open Graph SEO fields for detail pages, including `ogTitle`, `ogDescription`, and `openGraphMedia`.

## 0.1.0

### Minor Changes

- [#1959](https://github.com/shopware/frontends/pull/1959) [`c77daa6`](https://github.com/shopware/frontends/commit/c77daa6a11e96c7f3688b16f7da010b54c7f5e8b) Thanks [@patzick](https://github.com/patzick)! - Updated default types to Shopware 6.7
