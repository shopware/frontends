import { isProduct } from "@shopware/helpers";

import type { CmsPageEntity } from "../utils/cmsHead";

export type UseCmsHeadReturn = ReturnType<typeof useCmsHead>;

export function useCmsHead(
  entity: Ref<CmsPageEntity> | ComputedRef<CmsPageEntity>,
  options?: {
    /** Defaults to `shopName` from `app.config.ts`. */
    mainShopTitle?: string;
  },
): void {
  const unrefEntity = unref(entity);
  const product = isProduct(unrefEntity) ? unrefEntity : undefined;
  const route = useRoute();
  const { origin } = useRequestURL();
  const { siteUrl } = useRuntimeConfig().public;
  const shopName = options?.mainShopTitle ?? useAppConfig().shopName;
  const { currencyCode, getFormattedPrice } = usePrice();
  const { t } = useI18n();

  const tags = computed(() =>
    cmsHeadTags(unrefEntity, { shopName, route, origin, siteUrl }),
  );

  const price = computed(() => product && productSharePrice(product));

  const additionalMeta = computed(() => [
    ...(tags.value.keywords
      ? [{ name: "keywords", content: tags.value.keywords }]
      : []),
    ...(product
      ? productShareTags(product, {
          currencyCode: currencyCode.value,
          now: Date.now(),
        })
      : []),
  ]);

  useSeoMeta({
    title: () => tags.value.title,
    description: () => tags.value.description,
    ogTitle: () => tags.value.ogTitle,
    ogDescription: () => tags.value.ogDescription,
    ogImage: () => tags.value.ogImage,
    ogImageWidth: () => tags.value.ogImageWidth,
    ogImageHeight: () => tags.value.ogImageHeight,
    ogUrl: () => tags.value.url,
    ogType: () => tags.value.ogType,
    ogSiteName: () => tags.value.ogSiteName,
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
        href: tags.value.url,
      },
    ],
  }));
}
