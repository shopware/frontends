import { getTranslatedProperty } from "@shopware/helpers";

import type { Schemas } from "#shopware";

import type { OrderProduct } from "./orderLines";

type SizedProduct = OrderProduct<Schemas["Product"]> & { sizeGroup: string };

const option = (product?: Schemas["Product"]) => product?.options?.[0];

export function toSizedProducts(
  products: Schemas["Product"][],
): SizedProduct[] {
  return products
    .filter((product) => !product.parentId)
    .map((product) => {
      const variants = products
        .filter(
          ({ parentId, options }) =>
            parentId === product.id && options?.length === 1,
        )
        .sort(
          (a, b) => (option(a)?.position ?? 0) - (option(b)?.position ?? 0),
        );
      return {
        product,
        sizeGroup: getTranslatedProperty(option(variants[0])?.group, "name"),
        sizes: variants.map((variant) => ({
          label: getTranslatedProperty(option(variant), "name"),
          variant,
        })),
      };
    });
}
