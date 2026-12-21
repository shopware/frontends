import {
  getCategoryImageUrl,
  getCmsMeta,
  getTranslatedProperty,
  isLandingPage,
  isProduct,
} from "@shopware/helpers";

import type { Schemas } from "#shopware";

export type UseCmsHeadReturn = ReturnType<typeof useCmsHead>;

type CmsPageEntity =
  | Schemas["Category"]
  | Schemas["LandingPage"]
  | Schemas["Product"];

export function useCmsHead(
  entity: Ref<CmsPageEntity> | ComputedRef<CmsPageEntity>,
  options?: {
    /** Defaults to `shopName` from `app.config.ts`. */
    mainShopTitle?: string;
  },
): void {
  const unrefEntity = unref(entity);
  const product = isProduct(unrefEntity) ? unrefEntity : undefined;
  const canonicalUrl = useCanonicalUrl({ query: !product });
  const shopName = options?.mainShopTitle ?? useAppConfig().shopName;
  const { currencyCode, getFormattedPrice } = usePrice();
  const { t } = useI18n();
  // get title and meta tags available in the Shopware instance
  const cmsMeta = computed(() => getCmsMeta(unrefEntity));

  const title = computed(() => {
    const title = cmsMeta.value.title;
    return title && shopName ? `${title} | ${shopName}` : title || shopName;
  });

  const description = computed(
    () => cmsMeta.value.metaDescription || undefined,
  );

  const ogTitle = computed(() =>
    product
      ? getTranslatedProperty(product, "ogTitle") ||
        cmsMeta.value.metaTitle ||
        title.value
      : cmsMeta.value.metaTitle || undefined,
  );

  const ogDescription = computed(() =>
    product
      ? getTranslatedProperty(product, "ogDescription") ||
        description.value ||
        productShareDescription(product) ||
        undefined
      : description.value,
  );

  // access to image varies depending on the type of the entity
  const ogImage = computed(() => {
    if (product) return productShareImage(product);
    if (isLandingPage(unrefEntity)) return;
    const url = getCategoryImageUrl(unrefEntity as Schemas["Category"]);
    return url ? { url } : undefined;
  });

  const price = computed(() => product && productSharePrice(product));

  const additionalMeta = computed(() => [
    ...(cmsMeta.value.keywords
      ? [{ name: "keywords", content: cmsMeta.value.keywords }]
      : []),
    ...(product
      ? productShareTags(product, {
          currencyCode: currencyCode.value,
          now: Date.now(),
        })
      : []),
  ]);

  useSeoMeta({
    title,
    description,
    ogTitle,
    ogDescription,
    ogImage: () => ogImage.value?.url,
    ogImageWidth: () => ogImage.value?.width,
    ogImageHeight: () => ogImage.value?.height,
    ogUrl: canonicalUrl,
    ogType: product ? undefined : "website",
    ogSiteName: shopName,
    ...(product && {
      twitterCard: "summary_large_image",
      twitterLabel1: () =>
        price.value === undefined ? undefined : t("product.share.price"),
      twitterData1: () =>
        price.value === undefined ? undefined : getFormattedPrice(price.value),
      twitterLabel2: () => t("product.share.availability"),
      twitterData2: () =>
        t(`product.availability.${productAvailability(product, Date.now())}`),
    }),
  });

  useHead({
    meta: additionalMeta,
  });

  useHead(() => ({
    link: [
      {
        rel: "canonical",
        href: canonicalUrl.value,
      },
    ],
  }));
}
