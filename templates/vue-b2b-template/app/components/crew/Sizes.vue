<script setup lang="ts">
const { groups, crew } = defineProps<{
  groups: { name: string; labels: string[] }[];
  crew: number;
}>();

const sizes = defineModel<Record<string, SizeQuantities>>({ required: true });

const rows = computed(() =>
  groups.map((group) => {
    const quantities = sizes.value[group.name] ?? {};
    return {
      ...group,
      quantities,
      open: crew - sumQuantities(quantities),
    };
  }),
);

function setGroup(name: string, quantities: SizeQuantities) {
  sizes.value = { ...sizes.value, [name]: quantities };
}

function spread(name: string, labels: string[]) {
  setGroup(name, spreadEvenly(labels, crew));
}

function setSize(name: string, label: string, event: Event) {
  const input = event.target as HTMLInputElement;
  const value = Math.min(
    999,
    Math.max(0, Math.trunc(input.valueAsNumber) || 0),
  );
  input.value = value ? String(value) : "";
  setGroup(name, { ...sizes.value[name], [label]: value });
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <fieldset v-for="row in rows" :key="row.name">
      <legend class="sr-only">{{ row.name }}</legend>
      <div class="mb-2 flex items-baseline justify-between gap-3">
        <span class="font-semibold" aria-hidden="true">{{ row.name }}</span>
        <span
          class="text-sm font-semibold"
          :class="row.open === 0 ? 'text-ok' : 'text-warn'"
          aria-live="polite"
        >
          <template v-if="row.open > 0">
            {{ $t("b2b.crew.open", row.open) }}
          </template>
          <template v-else-if="row.open < 0">
            {{ $t("b2b.crew.over", -row.open) }}
          </template>
          <template v-else>{{ $t("b2b.crew.done") }}</template>
        </span>
      </div>
      <div class="grid grid-cols-[repeat(auto-fit,minmax(2.5rem,1fr))] gap-1.5">
        <label
          v-for="label in row.labels"
          :key="label"
          class="text-center text-sm"
        >
          {{ label }}
          <input
            class="b2b-number mt-1 h-11 w-full rounded border border-outline-outline bg-white text-center text-base font-semibold tabular-nums"
            type="number"
            inputmode="numeric"
            min="0"
            max="999"
            placeholder="0"
            :value="row.quantities[label] || ''"
            @input="setSize(row.name, label, $event)"
          />
        </label>
      </div>
      <button
        type="button"
        class="mt-2 bg-transparent py-1 text-sm font-semibold underline underline-offset-4 aria-disabled:opacity-60"
        :aria-disabled="row.open === 0"
        @click="spread(row.name, row.labels)"
      >
        {{ $t("b2b.crew.spread") }}
      </button>
    </fieldset>
  </div>
</template>
