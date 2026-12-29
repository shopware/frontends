<script setup lang="ts">
import type { Schemas } from "#shopware";

const { product, quantity } = defineProps<{
  product: Schemas["Product"];
  quantity?: number;
}>();

const { getFormattedPrice } = usePrice();
const tiers = computed(() => {
  const ranges = getTierRanges(product);
  return ranges.map((range, index) => ({
    ...range,
    active:
      quantity !== undefined &&
      quantity >= range.from &&
      quantity < (ranges[index + 1]?.from ?? Infinity),
  }));
});
</script>

<template>
  <dl class="grid auto-cols-fr grid-flow-col gap-px tabular-nums">
    <div
      v-for="tier in tiers"
      :key="tier.from"
      class="flex flex-col border-t-3 pt-2 transition-colors"
      :class="tier.active ? 'border-ink' : 'border-plate'"
    >
      <dt class="text-xs text-surface-on-surface-variant">
        {{ $t("b2b.order.from", { count: tier.from }) }}
      </dt>
      <dd class="font-bold">{{ getFormattedPrice(tier.unitPrice) }}</dd>
    </div>
  </dl>
</template>
