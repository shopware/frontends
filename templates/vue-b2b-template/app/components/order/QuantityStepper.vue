<script setup lang="ts">
const {
  label,
  min = 0,
  max = 999,
} = defineProps<{
  label: string;
  min?: number;
  max?: number;
}>();

const quantity = defineModel<number>({ required: true });

function setQuantity(value: number) {
  quantity.value = Math.min(max, Math.max(min, Math.trunc(value) || 0));
}

function onChange(event: Event) {
  const input = event.target as HTMLInputElement;
  setQuantity(input.valueAsNumber);
  input.value = String(quantity.value);
}
</script>

<template>
  <div
    class="b2b-stepper inline-flex items-stretch overflow-hidden rounded border border-outline-outline bg-white text-ink focus-within:border-ink"
  >
    <button
      type="button"
      class="grid w-11 place-items-center bg-transparent hover:bg-plate aria-disabled:opacity-35"
      :aria-label="$t('b2b.order.less', { label })"
      :aria-disabled="quantity <= min"
      @click="setQuantity(quantity - 1)"
    >
      <span class="i-carbon-subtract size-5" aria-hidden="true" />
    </button>
    <input
      class="b2b-number h-11 w-14 text-center font-semibold tabular-nums"
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      :value="quantity"
      :aria-label="$t('b2b.order.quantity', { label })"
      @change="onChange"
    />
    <button
      type="button"
      class="grid w-11 place-items-center bg-transparent hover:bg-plate aria-disabled:opacity-35"
      :aria-label="$t('b2b.order.more', { label })"
      :aria-disabled="quantity >= max"
      @click="setQuantity(quantity + 1)"
    >
      <span class="i-carbon-add size-5" aria-hidden="true" />
    </button>
    <span class="sr-only" role="status">{{ quantity }}</span>
  </div>
</template>
