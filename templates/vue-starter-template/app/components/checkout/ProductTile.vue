<script lang="ts" setup>
import { getSmallestThumbnailUrl } from "@shopware/helpers";

import type { Schemas } from "#shopware";

const { item } = defineProps<{
  item: Schemas["LineItem"];
}>();

const quantity = ref(item.quantity ?? 0);

const emit = defineEmits<{
  remove: [id: string];
  updateQuantity: [id: string, quantity: number];
}>();

const cover = computed(() =>
  item.cover ? getSmallestThumbnailUrl(item.cover) : undefined,
);
const placeholderSvg = useImagePlaceholder();
</script>
<template>
  <div
    class="flex gap-4"
    data-testid="checkout-product-tile-item"
    :data-product-id="item.referencedId"
  >
    <div class="w-37.5 h-37.5">
      <NuxtImg
        v-if="cover"
        data-testid="checkout-product-tile-image"
        :src="cover"
        :alt="`${item.label || item.payload?.name || ''} cart item`"
        class="object-cover object-center"
      />
      <div
        v-else-if="item.type === 'promotion'"
        class="w-full h-full flex items-center justify-center bg-surface-surface-container-low"
      >
        <div class="w-12 h-12 i-carbon-tag text-surface-on-surface-variant" />
      </div>
      <img
        v-else
        data-testid="checkout-product-tile-image-placeholder"
        :src="placeholderSvg"
        alt=""
        class="w-full h-full object-cover"
      />
    </div>
    <div class="grid grid-cols-2 justify-between py-2.5 grow">
      <div class="text-surface-on-surface">
        <div class="line-clamp-2">{{ item.label }}</div>
      </div>

      <SharedPrice
        class="text-right justify-start text-surface-on-surface ml-auto"
        :value="item.price?.totalPrice"
      />

      <div class="content-end">
        <FormQuantitySelect
          v-model="quantity"
          size="small"
          @update:modelValue="emit('updateQuantity', item.id, quantity)"
        />
      </div>
      <div class="content-end text-right">
        <FormLinkButton
          class="text-sm border-b-1 border-b-solid border-b-brand-primary hover:border-none"
          label="Remove"
          data-testid="checkout-product-tile-remove-button"
          @click="emit('remove', item.id)"
        />
      </div>
    </div>
  </div>
</template>
