<script setup lang="ts">
const { productId } = defineProps<{ productId: string }>();

const { t } = useI18n();
const { getFormattedPrice } = usePrice();
const { loadSizedProducts } = useSizedProducts();
const { addLines, isAdding } = useAddLines();
const { currency } = useSessionContext();

const {
  data: item,
  error,
  refresh,
} = await useAsyncData(
  () => `sizes-${productId}`,
  async () => (await loadSizedProducts("id", [productId]))[0] ?? null,
  { watch: [() => currency.value?.id] },
);

const quantities = ref<SizeQuantities>({});
const lines = computed(() =>
  item.value ? getSizeLines(item.value, quantities.value) : [],
);
const total = computed(() => sumLines(lines.value));
const count = computed(() => sumQuantities(quantities.value));

const rows = computed(() =>
  (item.value?.sizes ?? []).map(({ label, variant }) => {
    const quantity = quantities.value[label] ?? 0;
    const next = getTierRanges(variant).find(({ from }) => from > quantity);
    return {
      label,
      variant,
      quantity,
      total: quantity * getUnitPrice(variant, quantity),
      hint:
        quantity > 0 && next
          ? t("b2b.order.nextTier", {
              count: next.from - quantity,
              price: getFormattedPrice(next.unitPrice),
            })
          : "",
    };
  }),
);

function setQuantity(label: string, quantity: number) {
  quantities.value = { ...quantities.value, [label]: quantity };
}

async function addSizes() {
  if (!count.value) return;
  if (await addLines(lines.value, t("b2b.order.added", count.value))) {
    quantities.value = {};
  }
}
</script>

<template>
  <div v-if="error" role="alert">
    {{ $t("b2b.order.loadError") }}
    <button
      type="button"
      class="bg-transparent font-semibold underline"
      @click="refresh()"
    >
      {{ $t("b2b.order.retry") }}
    </button>
  </div>
  <section v-else-if="rows.length" class="w-full">
    <h2 class="mb-3 text-lg font-bold">{{ $t("b2b.order.sizeTable") }}</h2>
    <ul class="border-t border-outline-outline-variant">
      <li
        v-for="row in rows"
        :key="row.variant.id"
        class="grid grid-cols-[3rem_auto_1fr] items-center gap-x-4 border-b border-outline-outline-variant py-2.5"
        data-testid="size-row"
      >
        <span class="b2b-display text-xl">{{ row.label }}</span>
        <OrderQuantityStepper
          :model-value="row.quantity"
          :label="row.label"
          @update:model-value="setQuantity(row.label, $event)"
        />
        <span
          class="text-right font-semibold tabular-nums"
          :class="{ 'opacity-0': !row.quantity }"
        >
          {{ getFormattedPrice(row.total) }}
        </span>
        <span
          role="status"
          class="col-span-2 col-start-2 pt-1 text-sm empty:hidden"
          >{{ row.hint }}</span
        >
      </li>
    </ul>
    <div class="mt-5 flex items-end justify-between">
      <span>{{ $t("b2b.order.total") }}</span>
      <output class="b2b-display text-3xl tabular-nums">
        {{ getFormattedPrice(total) }}
      </output>
    </div>
    <button
      type="button"
      class="b2b-button mt-4 w-full"
      :aria-disabled="!count || isAdding"
      data-testid="add-sizes-button"
      @click="addSizes"
    >
      {{ count ? $t("b2b.order.addCount", count) : $t("b2b.order.add") }}
    </button>
  </section>
  <slot v-else />
</template>
