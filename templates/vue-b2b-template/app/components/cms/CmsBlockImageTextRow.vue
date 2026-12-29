<script setup lang="ts">
import type { CmsBlockImageTextRow } from "@shopware/composables";

const { content } = defineProps<{
  content: CmsBlockImageTextRow;
}>();

const PALETTES = [
  {
    grid: "lg:grid-cols-[5fr_4fr_4fr]",
    colors: ["#FFC21A", "#CFE3F8", "#FF8A3D"],
  },
  {
    grid: "lg:grid-cols-[4fr_4fr_5fr]",
    colors: ["#8FD9BC", "#E6EDF5", "#FFC21A"],
  },
];

const { getSlotContent } = useCmsBlock(() => content);

const columns = computed(() =>
  (["left", "center", "right"] as const).map((side) => ({
    side,
    image: getSlotContent(`${side}-image`),
    text: getSlotContent(`${side}-text`),
    cutout: getSlotCutout(getSlotContent(`${side}-image`)),
  })),
);
const isTiles = computed(() => content.cssClass?.includes("b2b-tiles"));
const palette = computed(
  () => PALETTES[((content.position ?? 1) + 1) % PALETTES.length]!,
);
</script>

<template>
  <div v-if="isTiles" class="grid gap-6 md:grid-cols-3" :class="palette.grid">
    <div
      v-for="({ side, text, cutout }, index) in columns"
      :key="side"
      class="tile"
      :style="{ backgroundColor: palette.colors[index] }"
    >
      <CmsGenericElement :content="text" class="tile-text" />
      <img
        v-if="cutout"
        :src="cutout"
        alt=""
        loading="lazy"
        class="tile-image"
      />
      <span
        class="i-carbon-arrow-right absolute bottom-6 left-6 size-7"
        aria-hidden="true"
      />
    </div>
  </div>
  <div
    v-else
    class="flex w-full flex-col items-stretch justify-center gap-6 md:flex-row"
  >
    <div
      v-for="{ side, image, text } in columns"
      :key="side"
      class="flex w-full flex-col md:flex-1"
    >
      <div class="mb-4 min-h-64 flex-1 overflow-hidden rounded">
        <CmsGenericElement :content="image" />
      </div>
      <CmsGenericElement :content="text" class="text-center" />
    </div>
  </div>
</template>

<style scoped>
.tile {
  --rte-h3-size: 1.625rem;
  --rte-h3-line: 1.1;
  --rte-heading-mb: 0.375rem;
  position: relative;
  overflow: hidden;
  min-height: 21rem;
  padding: 1.5rem;
  border-radius: 0.25rem;
  color: #0b1d36;
}

.tile:has(:focus-visible) {
  outline: 3px solid #0b1d36;
  outline-offset: 3px;
}

.tile-text {
  max-width: 17rem;
  font-size: 1rem;
}

.tile-text :deep(a) {
  font-size: inherit;
  font-stretch: 116%;
  font-weight: 800;
  letter-spacing: -0.02em;
  text-decoration: none;
  outline: none;
}

.tile-text :deep(a)::after {
  position: absolute;
  inset: 0;
  z-index: 1;
  content: "";
}

.tile-image {
  position: absolute;
  right: 1rem;
  bottom: -5%;
  width: 66%;
  height: 72%;
  object-fit: contain;
  object-position: right bottom;
  filter: drop-shadow(0 14px 16px rgb(8 22 45 / 0.3));
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.tile:hover .tile-image {
  transform: translate(-3%, -5%) scale(1.07) rotate(-3deg);
}

@media (prefers-reduced-motion: reduce) {
  .tile-image {
    transition: none;
  }
}
</style>
