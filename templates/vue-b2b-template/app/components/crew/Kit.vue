<script setup lang="ts">
const { t } = useI18n();
const { getFormattedPrice } = usePrice();
const { loadSizedProducts } = useSizedProducts();
const { addLines, isAdding } = useAddLines();
const { currency } = useSessionContext();

const kitId = shallowRef<CrewKit["id"]>("site");
const crew = shallowRef(12);
const excluded = ref<string[]>([]);
const sizes = ref<Record<string, SizeQuantities>>({});
const isSizing = shallowRef(false);

const {
  data: products,
  error,
  refresh,
} = await useAsyncData(
  "crew-kits",
  () =>
    loadSizedProducts("productNumber", [
      ...new Set(crewKits.flatMap(getKitProductNumbers)),
    ]),
  { watch: [() => currency.value?.id] },
);

const kit = computed(
  () => crewKits.find(({ id }) => id === kitId.value) ?? crewKits[0]!,
);
const items = computed(() =>
  getKitProductNumbers(kit.value).flatMap(
    (number) =>
      products.value?.find(({ product }) => product.productNumber === number) ??
      [],
  ),
);
const chosen = computed(() =>
  items.value.filter(
    ({ product }) => !excluded.value.includes(product.productNumber),
  ),
);
const sizeGroups = computed(() => {
  const groups = new Map<string, string[]>();
  for (const item of chosen.value) {
    if (item.sizes.length) {
      groups.set(
        item.sizeGroup,
        item.sizes.map(({ label }) => label),
      );
    }
  }
  return [...groups].map(([name, labels]) => ({ name, labels }));
});
const lines = computed(() =>
  chosen.value.flatMap((item) =>
    getCrewLines(item, crew.value, sizes.value[item.sizeGroup] ?? {}),
  ),
);
const total = computed(() => sumLines(lines.value));
const isReady = computed(
  () =>
    chosen.value.length > 0 &&
    sizeGroups.value.every(
      ({ name }) => sumQuantities(sizes.value[name] ?? {}) === crew.value,
    ),
);

const panel = useTemplateRef("panel");
async function showSizes(value: boolean) {
  isSizing.value = value;
  await nextTick();
  panel.value?.focus();
}

async function addKit() {
  if (!isReady.value) return;
  if (await addLines(lines.value, t("b2b.crew.added", crew.value))) {
    sizes.value = {};
    showSizes(false);
  }
}
</script>

<template>
  <section
    class="crew-stage"
    :class="kit.dark ? 'text-white' : 'text-ink'"
    :style="{
      '--stage': kit.color,
      '--stage-text': kit.dark ? '#fff' : '#0b1d36',
    }"
  >
    <div
      class="b2b-container grid items-center gap-x-8 gap-y-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:py-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)_23.5rem]"
    >
      <div class="crew-heading">
        <slot />
        <CrewKitSwitcher v-model="kitId" class="mt-8" />
      </div>

      <CrewFigure
        :kit="kit"
        :excluded="excluded"
        class="mx-auto w-[min(100%,24rem,max(17rem,calc((100svh-15.5rem)*0.555)))]"
      />

      <div
        ref="panel"
        tabindex="-1"
        role="group"
        :aria-label="
          isSizing ? $t('b2b.crew.chooseSizes') : $t('b2b.crew.pieces')
        "
        class="rounded bg-white p-6 text-ink shadow-[0_24px_60px_-20px_rgb(8_22_45/0.55)] outline-none lg:max-xl:col-span-2"
      >
        <div v-if="error || !items.length" role="alert">
          {{ $t("b2b.crew.error") }}
          <button
            type="button"
            class="b2b-button mt-4 w-full"
            @click="refresh()"
          >
            {{ $t("b2b.order.retry") }}
          </button>
        </div>
        <template v-else>
          <div class="mb-5 flex items-center justify-between gap-4">
            <span class="font-semibold leading-tight">
              {{ $t("b2b.crew.people") }}
            </span>
            <OrderQuantityStepper
              v-model="crew"
              :min="1"
              :label="$t('b2b.crew.people')"
            />
          </div>

          <CrewSizes
            v-if="isSizing"
            v-model="sizes"
            :groups="sizeGroups"
            :crew="crew"
          />
          <CrewPieces
            v-else
            v-model:excluded="excluded"
            :items="items"
            :crew="crew"
          />

          <div class="mt-5 flex items-end justify-between gap-4">
            <div>
              <div class="text-sm">{{ $t("b2b.order.total") }}</div>
              <output
                class="b2b-display block text-3xl tabular-nums"
                data-testid="crew-total"
              >
                {{ getFormattedPrice(total) }}
              </output>
            </div>
            <div class="text-right text-sm tabular-nums">
              <strong class="block text-base">
                {{ getFormattedPrice(total / crew) }}
              </strong>
              {{ $t("b2b.crew.perPerson") }}
            </div>
          </div>

          <p role="status" class="mt-4 text-sm text-warn empty:hidden">
            {{ chosen.length ? "" : $t("b2b.crew.empty") }}
          </p>
          <button
            v-if="isSizing || !sizeGroups.length"
            type="button"
            class="b2b-button mt-4 w-full"
            :aria-disabled="!isReady || isAdding"
            data-testid="crew-add"
            @click="addKit"
          >
            {{ $t("b2b.crew.add", crew) }}
          </button>
          <button
            v-else
            type="button"
            class="b2b-button mt-4 w-full"
            data-testid="crew-sizes"
            @click="showSizes(true)"
          >
            {{ $t("b2b.crew.chooseSizes") }}
            <span class="i-carbon-arrow-right size-5" aria-hidden="true" />
          </button>
          <button
            v-if="isSizing"
            type="button"
            class="mt-3 w-full bg-transparent py-2 text-sm font-semibold underline underline-offset-4"
            @click="showSizes(false)"
          >
            {{ $t("b2b.crew.back") }}
          </button>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.crew-stage {
  overflow: hidden;
  background-color: var(--stage);
  transition: background-color 0.6s ease;
}

.crew-heading {
  --rte-h1-size: clamp(2.75rem, 5.2vw, 5rem);
  --rte-h1-line: 0.95;
  --rte-heading-weight: 800;
  --rte-heading-mb: 1.25rem;
  font-size: 1.125rem;
}

@media (prefers-reduced-motion: reduce) {
  .crew-stage {
    transition: none;
  }
}
</style>
