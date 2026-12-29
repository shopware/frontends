<script setup lang="ts">
import type { CmsSectionSidebar } from "@shopware/composables";

const { content } = defineProps<{
  content: CmsSectionSidebar;
}>();

const { getPositionContent } = useCmsSection(() => content);
const sidebarBlocks = computed(() => getPositionContent("sidebar"));
const mainBlocks = computed(() => getPositionContent("main"));

provide("cms-section-layout", "sidebar");
</script>

<template>
  <div class="b2b-container flex flex-col gap-10 py-10 lg:flex-row xl:gap-14">
    <aside
      :aria-label="$t('layout.ariaLabels.contentSidebar')"
      class="flex w-full shrink-0 flex-col gap-4 lg:w-64"
      :class="{ 'max-lg:hidden': content.mobileBehavior === 'hidden' }"
    >
      <CmsGenericBlock
        v-for="block in sidebarBlocks"
        :key="block.id"
        :content="block"
      />
    </aside>
    <div class="flex min-w-0 flex-1 flex-col gap-16">
      <CmsGenericBlock
        v-for="block in mainBlocks"
        :key="block.id"
        :content="block"
      />
    </div>
  </div>
</template>
