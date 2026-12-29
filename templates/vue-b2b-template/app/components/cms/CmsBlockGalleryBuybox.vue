<script setup lang="ts">
import type { CmsBlockGalleryBuybox } from "@shopware/composables";

import type { Schemas } from "#shopware";

const { content } = defineProps<{
  content: CmsBlockGalleryBuybox;
}>();

const { getSlotContent } = useCmsBlock(() => content);
const gallery = computed(() => getSlotContent("left"));
const buyBox = computed(() => getSlotContent("right"));

const product = computed(() => {
  const data = buyBox.value?.data as
    | { product?: Schemas["Product"] }
    | undefined;
  return data?.product;
});
const cutout = computed(() => {
  const data = gallery.value?.data as { sliderItems?: unknown[] } | undefined;
  const hasOneImage = (data?.sliderItems?.length ?? 0) <= 1;
  return product.value && hasOneImage
    ? getProductCutout(product.value)
    : undefined;
});
</script>

<template>
  <div class="grid w-full gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
    <div class="min-w-0">
      <ProductStage
        v-if="cutout && product"
        :image="cutout"
        :name="product.translated.name"
      />
      <CmsGenericElement v-else :content="gallery" />
    </div>
    <div class="min-w-0">
      <CmsGenericElement :content="buyBox" />
    </div>
  </div>
</template>
