# shopware/frontends - helpers

Welcome to `@shopware/helpers` package.

For getting started documentation visit [https://developer.shopware.com/frontends/](https://developer.shopware.com/frontends/)

Documentation specific for this package: [helpers](https://developer.shopware.com/frontends/packages/helpers.html)

## Reusable classes

The `helpersCssClasses` variable, defined in the `cms/layoutClasses.ts` helper file, comprises an array of class names utilized within the CMS.

To enhance type support, a union type `HelpersCssClasses` is defined, which encompasses all class names present in the `helpersCssClasses` array.

```ts
const visibilityMap: Record<CmsVisibility, HelpersCssClasses> = {
  mobile: "max-md:hidden",
  tablet: "md:max-lg:hidden",
  desktop: "lg:hidden",
};
```

These classes can be integrated into a custom template, thereby ensuring consistency across different packages. For example as a `safelist` classes in unocss configuration file

```ts
import { helpersCssClasses } from "@shopware/helpers";

export default defineConfig({
  safelist: helpersCssClasses,
});
```

## `getBackgroundImageUrl` helper

The `getBackgroundImageUrl` function generates optimized CSS `url()` values for CMS background images. It extracts the raw URL, calculates the appropriate dimensions based on the media metadata, and applies image transformation parameters.

### Usage

```ts
import { getBackgroundImageUrl } from "@shopware/helpers";

const optimizedUrl = getBackgroundImageUrl(
  "url(https://cdn.shopware.store/.../image.jpg)",
  cmsBlockOrSection, // object with backgroundMedia.metaData.width/height
  { format: "webp", quality: 85 }, // optional
);
// => 'url("https://cdn.shopware.store/.../image.jpg?width=1000&fit=crop,smart&format=webp&quality=85")'
```

### Parameters

| Parameter | Type                                                                       | Description                                            |
| --------- | -------------------------------------------------------------------------- | ------------------------------------------------------ |
| `url`     | `string`                                                                   | CSS `url()` string containing the background image URL |
| `element` | `{ backgroundMedia?: { metaData?: { width?: number; height?: number } } }` | CMS section or block object with media metadata        |
| `options` | `BackgroundImageOptions` (optional)                                        | Format and quality settings                            |

### `BackgroundImageOptions`

```ts
type BackgroundImageOptions = {
  format?: string; // "webp" | "avif" | "jpg" | "png"
  quality?: number; // 0-100
};
```

When `format` or `quality` are provided, they are appended as query parameters to the image URL. If omitted, only the dimension and fit parameters are applied.

## `generateCdnSrcSet` helper

Generates an HTML `srcset` string using CDN width-based resizing. Useful as a fallback when media has no pre-generated thumbnails — the CDN handles on-the-fly resizing via query parameters.

### Usage

```ts
import { generateCdnSrcSet } from "@shopware/helpers";

const srcset = generateCdnSrcSet(
  "https://cdn.shopware.store/.../image.jpg",
  [400, 800, 1200, 1600], // optional, these are the defaults
  { format: "webp", quality: 85 }, // optional
);
// => "https://cdn.shopware.store/.../image.jpg?width=400&fit=crop,smart&format=webp&quality=85 400w, ...800w, ...1200w, ...1600w"
```

### Parameters

| Parameter | Type                                               | Description                                                     |
| --------- | -------------------------------------------------- | --------------------------------------------------------------- |
| `src`     | `string \| undefined`                              | Base image URL                                                  |
| `widths`  | `number[]` (optional)                              | Array of widths to generate (default: `[400, 800, 1200, 1600]`) |
| `options` | `{ format?: string; quality?: number }` (optional) | Format and quality settings                                     |

Returns `undefined` if `src` is falsy or URL parsing fails.

## `buildCdnImageUrl` helper

Builds an optimized CDN image URL with size parameters based on rendered element dimensions. Adds `width` or `height` (whichever is larger) rounded up to the nearest 100px, plus `fit=crop,smart`.

### Usage

```ts
import { buildCdnImageUrl } from "@shopware/helpers";

const url = buildCdnImageUrl("https://cdn.shopware.store/.../image.jpg", {
  width: 724,
  height: 760,
});
// => "https://cdn.shopware.store/.../image.jpg?height=800&fit=crop,smart"
```

### Parameters

| Parameter    | Type                                               | Description                           |
| ------------ | -------------------------------------------------- | ------------------------------------- |
| `src`        | `string \| undefined`                              | Base image URL                        |
| `dimensions` | `{ width: number; height: number }`                | Rendered element dimensions in pixels |
| `options`    | `{ format?: string; quality?: number }` (optional) | Format and quality settings           |

Returns an empty string if `src` is falsy. Returns the original `src` if URL parsing fails.

<!-- AUTO GENERATED CHANGELOG -->

## Changelog

Full changelog for stable version is available [here](https://github.com/shopware/frontends/blob/main/packages/helpers/CHANGELOG.md)

### Latest changes: 1.11.0

### Minor Changes

- [#2957](https://github.com/shopware/frontends/pull/2957) [`d97bf4c`](https://github.com/shopware/frontends/commit/d97bf4cc6fd6ba2a0d91e5d034472a916cb7a893) Thanks [@mkucmus](https://github.com/mkucmus)! - Support the customer group registration page. `getFrontendRouteName` maps its headless route name `store-api.customer-group-registration.config`. `getRouteFromPathInfo` and `getHeadlessPathInfo` know its technical path `/customer-group-registration/<id>`, which the Administration shows to merchants.

  `isTechnicalPath` now returns `true` for paths under `/customer-group-registration/`. The types `RouteNameFromPathInfo` and `HeadlessRouteName` get the new route names, so an exhaustive `switch` over them needs a new case.

- [#2957](https://github.com/shopware/frontends/pull/2957) [`d97bf4c`](https://github.com/shopware/frontends/commit/d97bf4cc6fd6ba2a0d91e5d034472a916cb7a893) Thanks [@mkucmus](https://github.com/mkucmus)! - Add `getHeadlessPathInfo`. It returns the `pathInfo` that a headless sales channel stores for a technical path, for example `/store-api/product/<id>` for `/detail/<id>`.

### Patch Changes

- [#2976](https://github.com/shopware/frontends/pull/2976) [`16066dd`](https://github.com/shopware/frontends/commit/16066ddece208d25b6b3b6b2c1687c0e7fbd61f1) Thanks [@AsadullahMaliyawala](https://github.com/AsadullahMaliyawala)! - `getBackgroundImageUrl` appends its parameters with `&` when the URL already has a query, and keeps parentheses in a quoted URL. Before, a Shopware media URL such as `image.jpg?ts=1596695076` became `image.jpg?ts=1596695076?width=1000&fit=crop,smart`, so the size was lost, and `image_(1).jpg` was cut off to `image_(1`, so the background image was missing.

- [#2957](https://github.com/shopware/frontends/pull/2957) [`d97bf4c`](https://github.com/shopware/frontends/commit/d97bf4cc6fd6ba2a0d91e5d034472a916cb7a893) Thanks [@mkucmus](https://github.com/mkucmus)! - `getCanonicalPathForTechnicalPath` keeps the trailing slash of the SEO path. Category SEO paths end in `/`, so a redirect from `/navigation/<id>` went to `/Sofas` instead of `/Sofas/` and showed a 404. Build the redirect target with `formatLink` from `useInternationalization(useLocalePath())`: `localePath` from `@nuxtjs/i18n` 10.8 and later removes the slash again.
