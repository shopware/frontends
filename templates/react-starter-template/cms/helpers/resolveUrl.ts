import {
  buildUrlPrefix,
  resolveCmsNavigationUrl,
  urlIsAbsolute,
} from "@shopware/helpers";

const MAX_URL_LENGTH = 2083;

export function resolveCmsUrl(url: string, urlPrefix: string): string {
  // A real navigation link is short; skip the rewrite instead of throwing, so
  // one overlong CMS link cannot take down the whole page render.
  if (url.length > MAX_URL_LENGTH) {
    return url;
  }
  return resolveCmsNavigationUrl(url, urlPrefix);
}

export function prefixUrl(url: string, urlPrefix: string): string {
  return buildUrlPrefix(url, urlPrefix).path;
}

export function isInternalUrl(url: string): boolean {
  return (
    !urlIsAbsolute(url) &&
    !url.startsWith("//") &&
    !url.startsWith("#") &&
    !url.startsWith("mailto:") &&
    !url.startsWith("tel:") &&
    !url.startsWith("sms:")
  );
}
