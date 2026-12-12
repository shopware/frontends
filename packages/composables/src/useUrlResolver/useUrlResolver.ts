import { resolveCmsNavigationUrl } from "@shopware/helpers";
import { inject } from "vue";

export function useUrlResolver() {
  const urlPrefix = inject("urlPrefix", "");
  const getUrlPrefix = () => urlPrefix;

  /**
   * Resolves a CMS-authored category link (`<segment>/navigation/<id>`) to a
   * prefixed storefront path; every other URL is returned unchanged.
   * See `resolveCmsNavigationUrl` in `@shopware/helpers`.
   */
  const resolveUrl = (url: string) => {
    if (url.length > 2083) {
      throw new Error("URL Input too long");
    }

    return resolveCmsNavigationUrl(url, getUrlPrefix());
  };

  return {
    resolveUrl,
    getUrlPrefix,
  };
}
