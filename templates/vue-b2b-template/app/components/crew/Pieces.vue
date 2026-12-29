<script setup lang="ts">
import type { Schemas } from "#shopware";

const { items, crew } = defineProps<{
  items: OrderProduct<Schemas["Product"]>[];
  crew: number;
}>();

const excluded = defineModel<string[]>("excluded", { required: true });
const { getFormattedPrice } = usePrice();

const rows = computed(() =>
  items.map(({ product, sizes }) => ({
    id: product.id,
    number: product.productNumber,
    name: product.translated.name,
    price: getFormattedPrice(getUnitPrice(product, sizes.length ? 1 : crew)),
    isExcluded: excluded.value.includes(product.productNumber),
  })),
);

function toggle(productNumber: string) {
  excluded.value = excluded.value.includes(productNumber)
    ? excluded.value.filter((number) => number !== productNumber)
    : [...excluded.value, productNumber];
}
</script>

<template>
  <fieldset>
    <legend class="mb-1 text-sm font-semibold">
      {{ $t("b2b.crew.pieces") }}
    </legend>
    <label
      v-for="row in rows"
      :key="row.id"
      class="flex min-h-11 cursor-pointer items-center gap-3 border-b border-outline-outline-variant text-sm"
    >
      <input
        type="checkbox"
        class="size-5 accent-ink"
        :checked="!row.isExcluded"
        @change="toggle(row.number)"
      />
      <span
        class="flex-1"
        :class="{ 'line-through opacity-60': row.isExcluded }"
      >
        {{ row.name }}
      </span>
      <span class="tabular-nums">{{ row.price }}</span>
    </label>
  </fieldset>
</template>
