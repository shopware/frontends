<script setup lang="ts">
const { image, name } = defineProps<{
  image: string;
  name: string;
}>();
</script>

<template>
  <div
    class="grid aspect-square place-items-center rounded bg-signal p-8 md:p-12 lg:sticky lg:top-40 lg:aspect-[7/6]"
  >
    <img
      :src="image"
      :alt="name"
      fetchpriority="high"
      class="h-full min-h-0 w-full object-contain drop-shadow-[0_22px_24px_rgb(8_22_45/0.35)]"
    />
  </div>
</template>
