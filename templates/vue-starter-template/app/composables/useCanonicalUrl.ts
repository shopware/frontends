/**
 * The URL of the current page without its hash. The host is
 * NUXT_PUBLIC_SITE_URL when it is a valid URL, else the host of the request.
 */
export function useCanonicalUrl(options?: {
  /** Pass `false` to drop the query string. */
  query?: boolean;
}): ComputedRef<string> {
  const route = useRoute();
  const { origin } = useRequestURL();
  const { siteUrl } = useRuntimeConfig().public;

  return computed(() =>
    buildCanonicalUrl(
      options?.query === false ? route.path : route.fullPath,
      origin,
      siteUrl,
    ),
  );
}
