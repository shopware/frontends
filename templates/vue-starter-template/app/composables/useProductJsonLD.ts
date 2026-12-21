import { defu } from "defu";

import type { Schemas } from "#shopware";

import type { JsonLDObject } from "../utils/productSeo";

export function useProductJsonLD(
  product: Schemas["Product"],
  additionalData: JsonLDObject = {},
): Record<string, never> {
  const { currencyCode } = usePrice();
  const canonicalUrl = useCanonicalUrl({ query: false });

  useHead(() => {
    const jsonLd = productJsonLd(product, {
      url: canonicalUrl.value,
      currencyCode: currencyCode.value,
      now: Date.now(),
    });
    return {
      script: [
        {
          type: "application/ld+json",
          innerHTML: JSON.stringify(defu(additionalData, jsonLd)),
        },
      ],
    };
  });

  return {};
}
