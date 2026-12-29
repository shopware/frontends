<script setup lang="ts">
import { getSmallestThumbnailUrl } from "@shopware/helpers";

import type { Schemas } from "#shopware";

const { item } = defineProps<{
  item: Schemas["LineItem"];
}>();

const emit = defineEmits<{
  remove: [id: string];
  updateQuantity: [id: string, quantity: number];
}>();

const { getFormattedPrice } = usePrice();
const { itemOptions, isPromotion } = useCartItem(toRef(() => item));
const placeholder = useImagePlaceholder();
const quantity = ref(item.quantity ?? 0);

const productNumber = computed(
  () => (item.payload as { productNumber?: string } | undefined)?.productNumber,
);
const cutout = computed(() => getCutout(productNumber.value));
const image = computed(
  () =>
    cutout.value ??
    (item.cover ? getSmallestThumbnailUrl(item.cover) : undefined) ??
    placeholder,
);
</script>

<template>
  <div
    class="flex gap-4"
    data-testid="checkout-product-tile-item"
    :data-product-id="item.referencedId"
  >
    <div class="grid size-28 shrink-0 place-items-center rounded bg-plate">
      <span
        v-if="isPromotion"
        class="i-carbon-tag size-10"
        aria-hidden="true"
      />
      <img
        v-else
        data-testid="checkout-product-tile-image"
        :src="image"
        alt=""
        class="size-28 rounded"
        :class="cutout ? 'object-contain p-2.5' : 'object-cover'"
      />
    </div>
    <div class="grid grow grid-cols-[1fr_auto] gap-x-4 gap-y-3">
      <div>
        <div class="line-clamp-2 font-bold">{{ item.label }}</div>
        <div
          v-for="{ group, option } in itemOptions"
          :key="String(group)"
          class="text-sm"
        >
          {{ group }}: <strong>{{ option }}</strong>
        </div>
        <div
          v-if="productNumber"
          class="text-xs text-surface-on-surface-variant"
        >
          {{ productNumber }}
        </div>
      </div>
      <div class="text-right tabular-nums">
        <strong>{{ getFormattedPrice(item.price?.totalPrice) }}</strong>
        <div
          v-if="!isPromotion"
          class="text-xs text-surface-on-surface-variant"
        >
          {{ getFormattedPrice(item.price?.unitPrice) }}
          {{ $t("b2b.order.each") }}
        </div>
      </div>
      <FormQuantitySelect
        v-if="!isPromotion"
        v-model="quantity"
        size="small"
        class="self-end justify-self-start"
        @update:model-value="emit('updateQuantity', item.id, quantity)"
      />
      <button
        type="button"
        class="col-start-2 min-h-8 self-end bg-transparent text-right text-sm underline underline-offset-4"
        data-testid="checkout-product-tile-remove-button"
        @click="emit('remove', item.id)"
      >
        {{ $t("b2b.order.remove") }}
      </button>
    </div>
  </div>
</template>
