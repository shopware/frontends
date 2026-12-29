<script setup lang="ts">
import type { Schemas } from "#shopware";

const { image } = defineProps<{ image?: Schemas["CmsSlot"] }>();

const cutout = computed(() => getSlotCutout(image));
</script>

<template>
  <div class="b2b-container">
    <div
      class="relative grid items-center rounded bg-[#12305C] text-white md:grid-cols-2"
    >
      <div class="relative h-80 md:h-full">
        <img
          v-if="cutout"
          :src="cutout"
          alt=""
          loading="lazy"
          class="absolute inset-x-0 bottom-0 mx-auto h-[118%] max-w-[80%] object-contain drop-shadow-[0_18px_24px_rgb(0_0_0/0.45)]"
        />
      </div>
      <div
        class="px-6 py-10 text-lg [--rte-flow:1.75rem] [--rte-h2-size:2.25rem] [--rte-h2-line:1.05] [--rte-heading-mb:1rem] md:py-20 md:pr-14 md:[--rte-h2-size:3rem]"
      >
        <slot />
      </div>
    </div>
  </div>
</template>
