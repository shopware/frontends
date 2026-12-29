<script setup lang="ts">
import type { Schemas } from "#shopware";

const COLORS = ["#FFC21A", "#FF8A3D", "#8FD9BC", "#CFE3F8"];

const { category } = useCategory();

const color = computed(
  () =>
    COLORS[
      Number.parseInt(category.value?.id?.at(-1) ?? "0", 16) % COLORS.length
    ],
);

const cutouts = computed(() => {
  const products = (category.value?.cmsPage?.sections ?? [])
    .flatMap((section) => section.blocks)
    .flatMap((block) => block.slots)
    .flatMap((slot) => {
      const data = slot.data as
        | { listing?: { elements?: Schemas["Product"][] } }
        | undefined;
      return data?.listing?.elements ?? [];
    });
  return [
    ...new Set(products.flatMap((product) => getProductCutout(product) ?? [])),
  ].slice(0, 3);
});
</script>

<template>
  <section class="overflow-hidden text-ink" :style="{ backgroundColor: color }">
    <div class="b2b-container flex min-h-52 items-end gap-6 md:min-h-64">
      <div class="flex-1 self-center py-8">
        <h1 class="b2b-display text-4xl leading-none md:text-6xl">
          {{ category?.translated?.name }}
        </h1>
        <slot />
      </div>
      <div class="flex self-stretch max-md:hidden" aria-hidden="true">
        <img
          v-for="(cutout, index) in cutouts"
          :key="cutout"
          :src="cutout"
          alt=""
          class="cutout"
          :style="{ '--delay': `${index * 80}ms` }"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.cutout {
  width: 11.5rem;
  height: 15rem;
  align-self: flex-end;
  margin-bottom: -1.5rem;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 10px 12px rgb(8 22 45 / 0.3));
  animation: rise 0.7s cubic-bezier(0.16, 1, 0.3, 1) var(--delay) backwards;
}

.cutout + .cutout {
  margin-left: -1rem;
}

@keyframes rise {
  from {
    transform: translateY(70%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cutout {
    animation: none;
  }
}
</style>
