/**
 * The URL of the current page without its hash. The host is
 * NUXT_PUBLIC_SITE_URL when it is set, else the host of the request.
 */
export function useCanonicalUrl(): ComputedRef<string> {
  const route = useRoute();
  const { origin } = useRequestURL();
  const { siteUrl } = useRuntimeConfig().public;

  return computed(() => {
    const base = (siteUrl || origin).replace(/\/+$/, "");
    const url = new URL(`${base}${route.fullPath}`);
    url.hash = "";
    return url.href;
  });
}
