<script setup lang="ts">
import type { CmsBlockRecommendedBundles } from "@shopware/composables";
import { computed } from "vue";

import { useCmsBlock } from "#imports";

const props = defineProps<{
  content: CmsBlockRecommendedBundles;
}>();
const { getSlotContent } = useCmsBlock(() => props.content);
const slotContent = computed(() => getSlotContent("content"));
</script>
<template>
  <div class="cms-block-recommended-bundles">
    <CmsGenericElement :content="slotContent" />
  </div>
</template>
