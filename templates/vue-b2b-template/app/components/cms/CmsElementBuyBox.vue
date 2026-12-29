<script setup lang="ts">
import type { CmsElementBuyBox } from "@shopware/composables";

const { content } = defineProps<{
  content: CmsElementBuyBox;
}>();

const { taxState } = useSessionContext();
const { product, changeVariant } = useProduct(
  content.data.product,
  content.data.configuratorSettings || [],
);
const { getFormattedPrice } = usePrice();
const { unitPrice, price, tierPrices, hasListPrice } = useProductPrice(product);

const hasVariants = computed(
  () => !!product.value?.parentId || (product.value?.childCount ?? 0) > 0,
);
</script>

<template>
  <div v-if="product" class="flex w-full flex-col items-start gap-6 text-ink">
    <OrderTierPrices
      v-if="tierPrices.length > 1"
      :product="product"
      class="w-full text-lg"
    />
    <div v-else class="b2b-display text-3xl tabular-nums">
      <s v-if="hasListPrice" class="mr-2 text-lg font-normal">
        {{ getFormattedPrice(price?.listPrice?.price) }}
      </s>
      {{ getFormattedPrice(unitPrice) }}
    </div>
    <p class="text-sm text-surface-on-surface-variant">
      {{
        taxState === "gross" ? $t("b2b.order.inclTax") : $t("b2b.order.exclTax")
      }}
    </p>

    <OrderSizeGrid
      v-if="hasVariants"
      :product-id="product.parentId ?? product.id"
    >
      <SwVariantConfigurator @change="changeVariant" />
      <SwProductAddToCart :product="product" />
    </OrderSizeGrid>
    <SwProductAddToCart v-else :product="product" />
  </div>
</template>
