<script setup lang="ts">
import { ApiClientError } from "@shopware/api-client";
import type { BoxLayout, DisplayMode } from "@shopware/composables";
import { useCmsTranslations } from "@shopware/composables";
import {
  buildUrlPrefix,
  getProductFromPrice,
  getProductManufacturerName,
  getProductName,
  getProductRoute,
} from "@shopware/helpers";
import { defu } from "defu";
import { computed, ref, toRef } from "vue";

import {
  useAddToCart,
  useAddToCartNotification,
  useNavigationContext,
  useNotifications,
  useProductWishlist,
  useUrlResolver,
} from "#imports";
import type { Schemas } from "#shopware";

const { pushSuccess, pushError } = useNotifications();

const {
  product: productProp,
  layoutType = "standard",
  isProductListing = false,
  hideBuyButton = false,
  showVariantOptions = false,
} = defineProps<{
  product: Schemas["Product"];
  layoutType?: BoxLayout;
  displayMode?: DisplayMode;
  isProductListing?: boolean;
  hideBuyButton?: boolean;
  showVariantOptions?: boolean;
}>();

type Translations = {
  product: {
    addedToWishlist: string;
    removedFromTheWishlist: string;
    reason: string;
    cannotAddToWishlist: string;
    addToCart: string;
    details: string;
    badges: {
      topseller: string;
    };
    addToWishlist: string;
    removeFromWishlist: string;
  };
};

let translations: Translations = {
  product: {
    addedToWishlist: "has been added to wishlist.",
    removedFromTheWishlist: "has been removed from wishlist.",
    reason: "Reason",
    cannotAddToWishlist: "cannot be added to wishlist.",
    addToCart: "Add to cart",
    details: "Details",
    badges: {
      topseller: "Tip",
    },
    addToWishlist: "Add to wishlist",
    removeFromWishlist: "Remove from wishlist",
  },
};

translations = defu(useCmsTranslations(), translations) as Translations;

const product = toRef(() => productProp);

const { addToCart } = useAddToCart(product);

const { addToWishlist, removeFromWishlist, isInWishlist } = useProductWishlist(
  product.value.id,
);
const isLoading = ref(false);

const toggleWishlistProduct = async () => {
  isLoading.value = true;

  try {
    if (!isInWishlist.value) {
      await addToWishlist();
      pushSuccess(
        `${product?.value.translated.name} ${translations.product.addedToWishlist}`,
      );
    } else {
      await removeFromWishlist();
      pushSuccess(
        `${product?.value.translated.name} ${translations.product.removedFromTheWishlist}`,
      );
    }
  } catch (error) {
    if (error instanceof ApiClientError) {
      const reason = error.details.errors?.[0]?.detail
        ? `${translations.product.reason}: ${error.details.errors?.[0]?.detail}`
        : "";
      return pushError(
        `${product?.value.translated.name} ${translations.product.cannotAddToWishlist}\n${reason}`,
        {
          timeout: 5000,
        },
      );
    }
  } finally {
    isLoading.value = false;
  }
};

const { addWithNotification, pendingProductId } = useAddToCartNotification();
const addToCartProxy = () => addWithNotification(product.value, addToCart);

const fromPrice = getProductFromPrice(product.value);
const productName = computed(() => getProductName({ product: product.value }));
const productManufacturer = computed(() =>
  getProductManufacturerName(product.value),
);

const { foreignKey: currentNavigationId, routeName } = useNavigationContext();
const referrerCategoryId = computed(() =>
  isProductListing && routeName.value === "frontend.navigation.page"
    ? currentNavigationId.value
    : undefined,
);
const { getUrlPrefix } = useUrlResolver();
const productLink = computed(() => {
  const productRoute = getProductRoute(product.value);
  const productRouteWithReferrer = {
    ...productRoute,
    state: {
      ...productRoute.state,
      referrerCategoryId: referrerCategoryId.value,
    },
  };

  return buildUrlPrefix(productRouteWithReferrer, getUrlPrefix());
});
</script>

<template>
  <div class="p-px flex flex-col justify-start items-start overflow-hidden">
    <SwProductCardImage
      :product="product"
      :translations="translations"
      :isInWishlist="isInWishlist"
      :isLoading="isLoading"
      :toggleWishlist="toggleWishlistProduct"
      :productLink="productLink"
    />
    <SwProductCardDetails
      :product="product"
      :productName="productName"
      :productManufacturer="productManufacturer"
      :translations="translations"
      :fromPrice="fromPrice"
      :addToCartProxy="addToCartProxy"
      :isAddingToCart="!!pendingProductId"
      :hideBuyButton="hideBuyButton"
      :showVariantOptions="showVariantOptions"
      :productLink="productLink"
      :layoutType="layoutType"
    />
  </div>
</template>
