import {
  getCategoryImageUrl,
  getCmsMeta,
  getTranslatedProperty,
  isLandingPage,
  isProduct,
} from "@shopware/helpers";

import type { Schemas } from "#shopware";

import { buildCanonicalUrl } from "./canonicalUrl";
import { productShareDescription, productShareImage } from "./productSeo";

export type CmsPageEntity =
  | Schemas["Category"]
  | Schemas["LandingPage"]
  | Schemas["Product"];

function shareImage(
  entity: CmsPageEntity,
): ReturnType<typeof productShareImage> {
  if (isProduct(entity)) return productShareImage(entity);
  if (isLandingPage(entity)) return;
  const url = getCategoryImageUrl(entity as Schemas["Category"]);
  return url ? { url } : undefined;
}

/** The title and tags of a CMS page that need no translation. */
export function cmsHeadTags(
  entity: CmsPageEntity,
  {
    shopName,
    route,
    origin,
    siteUrl,
  }: {
    shopName?: string;
    route: { path: string; fullPath: string };
    origin: string;
    siteUrl?: string;
  },
) {
  const product = isProduct(entity) ? entity : undefined;
  const meta = getCmsMeta(entity);
  const title =
    meta.title && shopName
      ? `${meta.title} | ${shopName}`
      : meta.title || shopName;
  const description = meta.metaDescription || undefined;
  const image = shareImage(entity);

  return {
    title,
    description,
    keywords: meta.keywords || undefined,
    ogTitle: product
      ? getTranslatedProperty(product, "ogTitle") || meta.metaTitle || title
      : meta.metaTitle || undefined,
    ogDescription: product
      ? getTranslatedProperty(product, "ogDescription") ||
        description ||
        productShareDescription(product) ||
        undefined
      : description,
    ogImage: image?.url,
    ogImageWidth: image?.width,
    ogImageHeight: image?.height,
    // og:type "product" comes with the product tags.
    ogType: product ? undefined : ("website" as const),
    ogSiteName: shopName,
    // A product page drops the query. Other pages keep it (paging, filters).
    url: buildCanonicalUrl(
      product ? route.path : route.fullPath,
      origin,
      siteUrl,
    ),
  };
}
