<script setup lang="ts">
import { useCmsTranslations } from "@shopware/composables";
import { defu } from "defu";
import { computed, toRefs } from "vue";

import { useAddToCart, useAddToCartNotification } from "#imports";
import type { Schemas } from "#shopware";

const props = defineProps<{
  product: Schemas["Product"];
}>();

type Translations = {
  product: {
    qty: string;
    addToCart: string;
    productNumber: string;
  };
};

let translations: Translations = {
  product: {
    qty: "Qty",
    addToCart: "Add to cart",
    productNumber: "Product number",
  },
};

translations = defu(useCmsTranslations(), translations) as Translations;

const { product } = toRefs(props);
const { addToCart, quantity } = useAddToCart(product);

const availableStock = computed(() => product.value?.availableStock ?? 0);
const minPurchase = computed(() => product.value?.minPurchase ?? 0);
const deliveryTime = computed(() => product.value?.deliveryTime);
const restockTime = computed(() => product.value?.restockTime);
const productNumber = computed(() => product.value?.productNumber ?? "");

const { addWithNotification, pendingProductId } = useAddToCartNotification();
const addToCartProxy = () => addWithNotification(product.value, addToCart);
</script>

<template>
  <div class="w-full inline-flex flex-col justify-start items-start gap-8">
    <SwQuantitySelect
      v-model="quantity"
      :min="product.minPurchase"
      :max="product.maxPurchase"
      :steps="product.purchaseSteps"
    />
    <SwStockInfo
      :availableStock="availableStock"
      :minPurchase="minPurchase"
      :deliveryTime="deliveryTime"
      :restockTime="restockTime"
    />
    <div class="self-stretch flex flex-col justify-start items-start gap-1">
      <SwBaseButton
        variant="primary"
        size="medium"
        :disabled="!product?.available"
        :loading="!!pendingProductId"
        block
        data-testid="add-to-cart-button"
        :data-product-id="product?.id"
        @click="addToCartProxy"
      >
        {{ translations.product.addToCart }}
      </SwBaseButton>
      <div
        class="self-stretch text-surface-on-surface text-xs font-normal leading-none"
      >
        {{ translations.product.productNumber }}: {{ productNumber }}
      </div>
    </div>
  </div>
</template>
