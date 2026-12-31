import { useCmsTranslations } from "@shopware/composables";
import { getCmsTranslate, getTranslatedProperty } from "@shopware/helpers";
import { defu } from "defu";
import { ref } from "vue";

import {
  useCartErrorParamsResolver,
  useCartNotification,
  useNotifications,
} from "#imports";
import type { Schemas } from "#shopware";

import { getAddToCartOutcome } from "../helpers/product/getAddToCartOutcome";

type Translations = {
  product: {
    addedToCart: string;
    notAddedToCart: string;
    viewCart: string;
  };
  errors: {
    [key: string]: string;
  };
};

const defaultTranslations: Translations = {
  product: {
    addedToCart: "has been added to cart.",
    notAddedToCart: "could not be added to cart.",
    viewCart: "View cart",
  },
  errors: {
    "product-stock-reached":
      "The product {name} is only available {quantity} times",
    "product-out-of-stock": "The product {name} is not available any more",
    "purchase-steps-quantity":
      "The product {name} is not available in this quantity. The quantity was changed to {quantity}",
    "min-order-quantity":
      "The quantity of product {name} did not meet the minimum order quantity threshold. The quantity has automatically been increased to {quantity}.",
    "bundle-insufficient-stock":
      "{bundleName} could not be added to cart because not all of its products are available in the requested quantity.",
  },
};

/** Runs an add-to-cart request and tells the shopper how it ended. */
export function useAddToCartNotification() {
  const translations = defu(
    useCmsTranslations(),
    defaultTranslations,
  ) as Translations;
  const { pushSuccess, pushError } = useNotifications();
  const { getErrorsCodes } = useCartNotification();
  const { resolveCartError } = useCartErrorParamsResolver();

  const pendingProductId = ref<string>();

  const addWithNotification = async (
    product: Schemas["Product"],
    addToCart: () => Promise<Schemas["Cart"]>,
  ) => {
    if (pendingProductId.value) return;
    pendingProductId.value = product.id;

    const name = getTranslatedProperty(product, "name");
    const pushNotAdded = () =>
      pushError(`${name} ${translations.product.notAddedToCart}`);

    getErrorsCodes();
    try {
      const cart = await addToCart();
      const { status, errors } = getAddToCartOutcome(
        product.id,
        cart,
        getErrorsCodes(),
      );

      for (const element of errors) {
        const { messageKey, params } = resolveCartError(element);
        if (translations.errors[messageKey])
          pushError(getCmsTranslate(translations.errors[messageKey], params));
      }

      if (status === "notAdded") pushNotAdded();
      if (status === "added")
        pushSuccess(`${name} ${translations.product.addedToCart}`, {
          action: {
            label: translations.product.viewCart,
            to: "/checkout/cart",
          },
        });
    } catch (error) {
      console.error("Add to cart failed:", error);
      pushNotAdded();
    } finally {
      pendingProductId.value = undefined;
    }
  };

  return { addWithNotification, pendingProductId };
}
