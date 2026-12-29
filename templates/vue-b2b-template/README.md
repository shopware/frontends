# Vue B2B Template

A Shopware Frontends template for B2B storefronts. It extends [vue-starter-template](../vue-starter-template) as a Nuxt layer, so it inherits all pages, components, composables and configuration from it. On top of the starter it adds:

- a crew kit configurator on the homepage: pick the work, the crew size and the sizes, then add everything to the cart at once
- a size grid on product pages that orders several sizes together
- volume prices on every product card

The layer is resolved by relative path, so the template only works inside this monorepo.

## Development

Run from the repository root:

```bash
pnpm i
pnpm run dev --filter=vue-b2b-template
```

The storefront runs on `http://localhost:3000` against the public demo backend. To use your own Shopware instance, create a `.env` file in this directory:

```bash
NUXT_PUBLIC_SHOPWARE_ENDPOINT=https://your-shop.com/store-api/
NUXT_PUBLIC_SHOPWARE_ACCESS_TOKEN=your-access-token
```

## Caching

Shared caching is off, so one company's prices never reach another visitor. `nuxt.config.ts` sets `cacheableReads: false` and overrides the starter's `/**` ISR rule. Keep both when you change the config.

## Homepage

The homepage is the CMS layout "B2B template homepage", set as the home page layout of the demo's B2B sales channel. Its blocks use `b2b-*` CSS classes. Most are UnoCSS shortcuts in `uno.config.ts`, and three pick a component:

| CSS class on the block | Block type              | Renders                                                  |
| ---------------------- | ----------------------- | -------------------------------------------------------- |
| `b2b-crew-kit`         | Image & text            | Crew kit configurator, with the left text as its heading |
| `b2b-tiles`            | Image & text, 3 columns | Colored category tiles                                   |
| `b2b-cutout-banner`    | Image & text            | Banner with the left image as a cutout                   |

Renaming a class on one side only breaks the layout without an error.

## Demo product images

`public/kit/` holds the demo products without their background, named after the product number. `app/utils/cutouts.ts` maps a product to its file, and a product without one shows its normal cover image. The kits, with their product numbers and the position of each piece, are in `app/utils/crewKits.ts`. Change both when you use your own catalog.

## Overriding the starter

Files in this directory win over the starter's files at the same path:

- `app/pages/` for pages
- `app/components/` for components. Overrides of CMS components (`CmsBlock*`, `CmsElement*`) must sit in `app/components/cms/`, and overrides of SEO page resolvers in `app/components/global/`. Anywhere else they do not render, with no error.
- `app/app.config.ts` and `nuxt.config.ts` for configuration
- `uno.config.ts` for styling. UnoCSS does not inherit this file from a layer, so keep re-exporting or merging the starter's config. Without it the theme colors are silently missing.
