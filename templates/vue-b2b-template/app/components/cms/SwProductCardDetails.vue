<script setup lang="ts">
import type { BoxLayout } from "@shopware/composables";
import type { UrlRouteOutput } from "@shopware/helpers";

import type { Schemas } from "#shopware";

const { product } = defineProps<{
  product: Schemas["Product"];
  productName: string | null;
  productManufacturer?: string | null;
  translations: {
    product: { addToCart: string; details: string };
    errors: Record<string, string>;
  };
  fromPrice?: number;
  addToCartProxy: () => Promise<void>;
  productLink: UrlRouteOutput;
  layoutType?: BoxLayout;
}>();

const hasVariants = computed(
  () => !!product.parentId || (product.childCount ?? 0) > 0,
);
</script>

<template>
  <div class="flex flex-1 flex-col gap-4 self-stretch pt-4">
    <div class="flex-1">
      <div class="text-xs tabular-nums text-surface-on-surface-variant">
        {{ product.productNumber }}
      </div>
      <RouterLink
        :to="productLink"
        class="mt-1 line-clamp-2 text-lg font-bold leading-snug text-ink hover:underline"
        data-testid="product-box-product-name-link"
      >
        {{ productName }}
      </RouterLink>
    </div>
    <OrderTierPrices
      :product="product"
      data-testid="product-box-product-price"
    />
    <RouterLink v-if="hasVariants" :to="productLink" class="b2b-button w-full">
      {{ $t("b2b.order.sizes") }}
    </RouterLink>
    <button
      v-else
      type="button"
      class="b2b-button w-full"
      :disabled="!product.available"
      data-testid="add-to-cart-button"
      @click="addToCartProxy"
    >
      {{ translations.product.addToCart }}
    </button>
  </div>
</template>
