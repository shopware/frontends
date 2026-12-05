import { buildUrlPrefix } from "./buildUrlPrefix";

/**
 * Category links in Shopware rich text are stored as
 * `<segment>/navigation/<categoryId>`, optionally followed by `#` or a
 * query/fragment, where `<segment>` is the SEO domain placeholder or a language
 * code (`en-GB`), not a real path.
 *
 * Anchored at both ends with only `[a-zA-Z0-9-]` in the first segment, so it
 * never matches a URL with a scheme (`https:`, `javascript:`), a
 * protocol-relative `//host` or a deeper relative path, and the rewrite always
 * yields `navigation/<id>…`, which cannot carry a scheme. The pattern is
 * linear, so it is safe on long input.
 */
const NAVIGATION_PLACEHOLDER_PATTERN =
  /^[a-zA-Z0-9-]+\/(navigation\/[a-zA-Z0-9]+(?:[?#][\s\S]*)?)$/;

/**
 * Resolves a CMS-authored category link (`<segment>/navigation/<id>`) to a
 * storefront path: drops the placeholder or language segment and applies the
 * URL prefix. Any other URL — absolute, protocol-relative, `mailto:`, anchors,
 * other relative paths — is returned unchanged.
 *
 * @example
 * resolveCmsNavigationUrl("en-GB/navigation/abc#", "de-DE"); // "/de-DE/navigation/abc#"
 * resolveCmsNavigationUrl("https://example.com/a/navigation/b", "de-DE"); // unchanged
 *
 * @category CMS (Shopping Experiences)
 */
export function resolveCmsNavigationUrl(url: string, prefix: string): string {
  const match = NAVIGATION_PLACEHOLDER_PATTERN.exec(url);
  return match?.[1] ? buildUrlPrefix(match[1], prefix).path : url;
}
