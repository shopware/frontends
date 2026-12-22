function isHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function buildCanonicalUrl(
  path: string,
  origin: string,
  siteUrl?: string,
): string {
  const base = siteUrl && isHttpUrl(siteUrl) ? siteUrl : origin;
  const url = new URL(`${base.replace(/\/+$/, "")}${path}`);
  url.hash = "";
  return url.href;
}
