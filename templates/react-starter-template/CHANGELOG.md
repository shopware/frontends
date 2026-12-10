# react-starter-template

## 0.0.3

### Patch Changes

- [#2909](https://github.com/shopware/frontends/pull/2909) [`fe6506c`](https://github.com/shopware/frontends/commit/fe6506cbea8a709f1d13e6e1d33bb77bb91fa16a) Thanks [@patzick](https://github.com/patzick)! - Only rewrite CMS rich-text links of the form `<segment>/navigation/<id>` in `resolveCmsUrl`. The pattern is now anchored, so absolute, protocol-relative, `mailto:`/`tel:` and deeper relative URLs that merely contain `/navigation/` are left untouched instead of losing their first segment.

  An overlong URL (over 2083 characters) is now returned unchanged instead of throwing, so a single such CMS link no longer sends the whole page to the error boundary.

  The matching itself now comes from `resolveCmsNavigationUrl` in `@shopware/helpers`.

- [#2949](https://github.com/shopware/frontends/pull/2949) [`c8ef984`](https://github.com/shopware/frontends/commit/c8ef9847b9ce4ce0f0c2bd1769f671f6bba1daed) Thanks [@ft4k696bk6-prog](https://github.com/ft4k696bk6-prog)! - Expose the optional `fetchPriorityHigh` setting in the CMS image configuration type.

- [#2912](https://github.com/shopware/frontends/pull/2912) [`c1a1dfb`](https://github.com/shopware/frontends/commit/c1a1dfb492e2b2ad448fb890b83c6f3a65016071) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - The product listing grid now carries `data-testid="listing-results"` and echoes the listing response on it: `data-sorting` holds the applied sorting, `data-manufacturer` and `data-properties` hold the applied filter ids joined with `|`. The values come from the Store API response (`sorting` and `currentFilters`), not from the URL, so e2e tests can wait until the listing reflects a filter or sort without watching network traffic. This covers the CMS product listing and the search page in both starter templates.

- [#2912](https://github.com/shopware/frontends/pull/2912) [`c1a1dfb`](https://github.com/shopware/frontends/commit/c1a1dfb492e2b2ad448fb890b83c6f3a65016071) Thanks [@mdanilowicz](https://github.com/mdanilowicz)! - Close gaps the shared e2e suite found against the Vue starter:

  - The wishlist page has a "Clear wishlist" button (`data-testid="clear-wishlist-button"`) that removes every product and reads the list again.
  - The product card's wishlist toggle carries `data-in-wishlist`, as in `cms-base-layer`.
  - After a retry of the recovery link check, focus moves to the new password field, or to the message when the link turns out expired or invalid, instead of being lost with the retry button.

- [#2908](https://github.com/shopware/frontends/pull/2908) [`fb818d1`](https://github.com/shopware/frontends/commit/fb818d1b86ae8a1fa7499071afbe7e56ed6345e5) Thanks [@patzick](https://github.com/patzick)! - Security hardening: the rich-text sanitizer now decodes `href` and `src` values with the `entities` package before its URL safety check. xss's `friendlyAttrValue` left named entities such as `&Tab;`, `&NewLine;` and `&colon;` undecoded, so `java&Tab;script:alert(1)` passed the check and the browser turned it back into a working `javascript:` link.

  Behaviour changes:

  - `src` values go through the same check and allow only relative paths, `http(s):` and raster `data:image/(png|gif|jpeg|webp|avif)` URLs. Relative image paths are now kept; `data:image/svg+xml` and `ftp:` sources are dropped.
  - `href` and `src` are removed from tags whose whitelist does not allow them (before, `<div href="…">` kept its `href`).
  - `href`, `src` and `data-*` values are written with `<` and `>` escaped, so a value holding `</iframe>` can no longer close an allowed iframe early.
  - `sms:` links are kept and render as a plain `<a>`, not `next/link`.

## 0.0.2

### Patch Changes

- Updated dependencies [[`9ec153c`](https://github.com/shopware/frontends/commit/9ec153cc96ef6a0ede1780da378fbb6309d5e1a1)]:
  - @shopware/design-tokens@0.1.0
