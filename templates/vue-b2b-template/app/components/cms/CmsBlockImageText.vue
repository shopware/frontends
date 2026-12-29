<script setup lang="ts">
import type { CmsBlockImageText } from "@shopware/composables";

defineOptions({ inheritAttrs: false });

const { content } = defineProps<{
  content: CmsBlockImageText;
}>();

const { getSlotContent } = useCmsBlock(() => content);

const leftContent = computed(() => getSlotContent("left"));
const rightContent = computed(() => getSlotContent("right"));
const cssClass = computed(() => content.cssClass ?? "");
const isCategoryIntro = computed(() => {
  const config = rightContent.value?.config as
    | { content?: { value?: unknown } }
    | undefined;
  return config?.content?.value === "category.description";
});
</script>

<template>
  <CrewKit v-if="cssClass.includes('b2b-crew-kit')">
    <CmsGenericElement :content="leftContent" />
  </CrewKit>
  <CmsCutoutBanner
    v-else-if="cssClass.includes('b2b-cutout-banner')"
    :image="leftContent"
  >
    <CmsGenericElement :content="rightContent" />
  </CmsCutoutBanner>
  <ProductCategoryBanner v-else-if="isCategoryIntro">
    <CmsGenericElement :content="rightContent" class="mt-4 max-w-xl text-lg" />
  </ProductCategoryBanner>
  <div
    v-else
    v-bind="$attrs"
    class="flex w-full flex-col items-stretch justify-start gap-6 md:flex-row"
  >
    <div class="flex w-full min-w-0 flex-col p-4 md:flex-1">
      <CmsGenericElement :content="leftContent" class="flex-1" />
    </div>
    <div class="flex w-full min-w-0 flex-col p-4 md:flex-1">
      <CmsGenericElement :content="rightContent" class="flex-1" />
    </div>
  </div>
</template>
