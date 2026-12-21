<script setup lang="ts">
import {
  getSmallestThumbnailUrl,
  getTranslatedProperty,
} from "@shopware/helpers";
import { useTemplateRef } from "vue";

import type { Schemas } from "#shopware";

const props = defineProps<{ product: Schemas["Product"] }>();

const { product } = toRefs(props);
const { unitPrice, displayFrom } = useProductPrice(product);

const DEFAULT_THUMBNAIL_SIZE = 10;
const imageElement = useTemplateRef<HTMLImageElement>("imageElement");
const { width, height } = useElementSize(imageElement);

function roundUp(num: number) {
  return num ? Math.ceil(num / 100) * 100 : DEFAULT_THUMBNAIL_SIZE;
}

const thumbnailUrl = computed(() =>
  getSmallestThumbnailUrl(product.value.cover?.media),
);
const placeholderSvg = useImagePlaceholder();

const srcPath = computed(() => {
  if (!thumbnailUrl.value) return undefined;
  const biggestParam =
    width.value > height.value
      ? `width=${roundUp(width.value)}`
      : `height=${roundUp(height.value)}`;
  return `${thumbnailUrl.value}?${biggestParam}&fit=crop,smart`;
});
</script>
<template>
  <div
    class="p-3 h-14 text-sm flex items-center gap-3 hover:bg-surface-surface-container cursor-pointer transition duration-300 bg-surface-surface"
  >
    <div
      class="rounded-md border-1 border-outline-outline-variant overflow-hidden flex-none"
    >
      <NuxtImg
        v-if="srcPath"
        ref="imageElement"
        loading="lazy"
        data-testid="layout-search-suggest-image"
        :src="srcPath"
        class="h-8 w-8 object-cover"
        alt="Product image"
      />
      <img
        v-else
        data-testid="layout-search-suggest-image-placeholder"
        :src="placeholderSvg"
        alt=""
        class="h-8 w-8 object-cover"
      />
    </div>
    <div class="flex items-center justify-between overflow-hidden gap-5 grow">
      <div
        data-testid="layout-search-suggest-name"
        class="text-surface-on-surface-variant whitespace-nowrap overflow-hidden text-ellipsis"
      >
        {{ getTranslatedProperty(product, "name") }}
      </div>
      <div class="flex-none text-right">
        <SharedPrice
          v-if="unitPrice"
          data-testid="layout-search-suggest-price"
          class="justify-end"
          :value="unitPrice"
        >
          <template #beforePrice>
            <span v-if="displayFrom">{{ $t("product.price.from") }}</span>
          </template>
        </SharedPrice>
        <ProductUnits
          data-testid="layout-search-suggest-units"
          :product="product"
          :show-content="false"
          class="text-3"
        />
      </div>
    </div>
  </div>
</template>
