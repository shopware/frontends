<script
  setup
  lang="ts"
  generic="
    ListingFilter extends {
      code: string;
      min?: number;
      max?: number;
      label: string;
    }
  "
>
import { useCmsTranslations } from "@shopware/composables";
import { onClickOutside, useDebounceFn, useEventListener } from "@vueuse/core";
import { defu } from "defu";
import { onMounted, reactive, ref, watch } from "vue";

import type { Schemas } from "#shopware";

const emits =
  defineEmits<
    (e: "select-value", value: { code: string; value: unknown }) => void
  >();

const {
  filter,
  selectedFilters,
  displayMode = "accordion",
} = defineProps<{
  filter: ListingFilter;
  selectedFilters: Schemas["ProductListingResult"]["currentFilters"];
  displayMode?: "accordion" | "dropdown";
}>();

type Translations = {
  listing: {
    min: string;
    max: string;
  };
};
let translations: Translations = {
  listing: {
    min: "Min",
    max: "Max",
  },
};
translations = defu(useCmsTranslations(), translations) as Translations;

const prices = reactive<{ min: number; max: number }>({
  min: 0,
  max: 0,
});

onMounted(() => {
  prices.min = Math.floor(selectedFilters.price?.min ?? filter.min ?? 0);
  prices.max = Math.floor(selectedFilters.price?.max ?? filter.max ?? 0);
});

// An emptied number input reports "", which `v-model.number` would store in
// a number. Keep the last price instead.
function onPriceInput(event: Event, bound: "min" | "max") {
  const value = (event.target as HTMLInputElement).valueAsNumber;
  if (!Number.isNaN(value)) prices[bound] = value;
}

const isFilterVisible = ref<boolean>(false);
const toggle = () => {
  isFilterVisible.value = !isFilterVisible.value;
};

const dropdownElement = ref(null);
onClickOutside(dropdownElement, () => {
  isFilterVisible.value = false;
});

function onMinPriceChange(newPrice: number, oldPrice: number) {
  if (newPrice === oldPrice || oldPrice === 0) return;
  emits("select-value", {
    code: "min-price",
    value: newPrice,
  });
}
const debounceMinPriceUpdate = useDebounceFn(onMinPriceChange, 500);
watch(() => prices.min, debounceMinPriceUpdate);

function onMaxPriceChange(newPrice: number, oldPrice: number) {
  if (newPrice === oldPrice || oldPrice === 0) return;
  emits("select-value", {
    code: "max-price",
    value: newPrice,
  });
}
const debounceMaxPriceUpdate = useDebounceFn(onMaxPriceChange, 500);
watch(() => prices.max, debounceMaxPriceUpdate);

// Slider drag logic
type DragType = "min" | "max" | null;
const dragging = ref<DragType>(null);
const sliderRect = ref<DOMRect | null>(null);

const getClientX = (event: MouseEvent | TouchEvent): number =>
  event instanceof MouseEvent ? event.clientX : event.touches[0]?.clientX || 0;

const updateSliderValue = (clientX: number) => {
  if (!dragging.value || !sliderRect.value) return;

  const min = filter.min ?? 0;
  const max = filter.max ?? 100;
  const percent = Math.min(
    Math.max((clientX - sliderRect.value.left) / sliderRect.value.width, 0),
    1,
  );
  const value = Math.round(min + percent * (max - min));

  if (dragging.value === "min") {
    if (value >= min && value <= prices.max) prices.min = value;
  } else {
    if (value <= max && value >= prices.min) prices.max = value;
  }
};

const onDrag = (event: MouseEvent | TouchEvent) => {
  if (!dragging.value) return;
  event.preventDefault();
  updateSliderValue(getClientX(event));
};

const stopDrag = () => {
  dragging.value = null;
  sliderRect.value = null;
};

useEventListener(window, "mousemove", onDrag);
useEventListener(window, "mouseup", stopDrag);
useEventListener(window, "touchmove", onDrag, { passive: false });
useEventListener(window, "touchend", stopDrag);

const startDrag = (type: "min" | "max", event: MouseEvent | TouchEvent) => {
  event.preventDefault();
  dragging.value = type;
  const slider = (event.target as HTMLElement).closest(".relative.w-64.h-10");
  if (slider) {
    sliderRect.value = slider.getBoundingClientRect();
  }
};
</script>

<template>
  <div class="self-stretch flex flex-col justify-start items-start gap-4">
    <!-- Accordion header (only in accordion mode) -->
    <template v-if="displayMode === 'accordion'">
      <div class="self-stretch flex flex-col justify-center items-center">
        <div
          class="self-stretch py-3 border-b border-outline-outline-variant inline-flex justify-between items-center gap-1 cursor-pointer"
          @click="toggle"
          role="button"
          tabindex="0"
          :aria-expanded="isFilterVisible"
          :aria-controls="`filter-${filter.code}`"
          @keydown.enter="toggle"
          @keydown.space.prevent="toggle"
        >
          <div class="flex-1 flex items-center gap-2.5">
            <div
              class="flex-1 text-surface-on-surface text-base font-bold leading-normal text-left"
            >
              {{ filter.label }}
            </div>
          </div>
          <span class="flex items-center justify-center" aria-hidden="true">
            <SwChevronIcon
              :direction="isFilterVisible ? 'up' : 'down'"
              :size="24"
            />
          </span>
        </div>
      </div>
    </template>

    <!-- Filter content -->
    <transition name="filter-collapse">
      <div
        v-if="isFilterVisible || displayMode === 'dropdown'"
        :id="filter.code"
        class="self-stretch flex flex-col justify-start items-start gap-2.5"
      >
        <div class="self-stretch flex flex-col justify-start items-start gap-1">
          <div
            class="self-stretch inline-flex justify-between items-center gap-2"
          >
            <div
              class="w-16 h-10 px-2 py-1 rounded-lg outline outline-1 outline-offset-[-1px] outline-outline-outline-variant inline-flex flex-col justify-center items-start gap-2.5"
            >
              <input
                type="number"
                :placeholder="translations.listing.min"
                :value="prices.min"
                @input="onPriceInput($event, 'min')"
                class="w-full bg-transparent border-none outline-none text-surface-on-surface text-sm font-normal leading-tight"
                @change="
                  emits('select-value', {
                    code: filter.code,
                    value: { min: prices.min, max: prices.max },
                  })
                "
                :min="filter.min"
                :max="prices.max"
              />
            </div>
            <div
              class="w-16 h-10 px-2 py-1 rounded-lg outline outline-1 outline-offset-[-1px] outline-outline-outline-variant inline-flex flex-col justify-center items-start gap-2.5"
            >
              <input
                type="number"
                :placeholder="translations.listing.max"
                :value="prices.max"
                @input="onPriceInput($event, 'max')"
                class="w-full bg-transparent border-none outline-none text-surface-on-surface text-sm font-normal leading-tight"
                @change="
                  emits('select-value', {
                    code: filter.code,
                    value: { min: prices.min, max: prices.max },
                  })
                "
                :min="prices.min"
                :max="filter.max"
              />
            </div>
          </div>
          <!-- Custom slider UI -->
          <div
            class="relative w-64 h-10 mt-2 mx-auto flex items-center select-none"
          >
            <!-- Track -->
            <div
              class="absolute left-0 top-1/2 -translate-y-1/2 w-full h-2 bg-surface-surface-container-highest rounded-full"
            ></div>
            <!-- Active range -->
            <div
              class="absolute top-1/2 -translate-y-1/2 h-2 bg-surface-surface-primary rounded-full"
              :style="{
                left:
                  ((prices.min - (filter.min ?? 0)) /
                    ((filter.max ?? 100) - (filter.min ?? 0))) *
                    100 +
                  '%',
                width:
                  ((prices.max - prices.min) /
                    ((filter.max ?? 100) - (filter.min ?? 0))) *
                    100 +
                  '%',
              }"
            ></div>
            <!-- Min thumb -->
            <div
              class="absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-brand-primary rounded-full shadow-[2px_2px_10px_0px_rgba(0,0,0,0.15)] cursor-pointer touch-none"
              :style="{
                left: `calc(${((prices.min - (filter.min ?? 0)) / ((filter.max ?? 100) - (filter.min ?? 0))) * 100}% - 10px)`,
              }"
              @mousedown.prevent="startDrag('min', $event)"
              @touchstart.prevent="startDrag('min', $event)"
            ></div>
            <!-- Max thumb -->
            <div
              class="absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-brand-primary rounded-full shadow-[2px_2px_10px_0px_rgba(0,0,0,0.15)] cursor-pointer touch-none"
              :style="{
                left: `calc(${((prices.max - (filter.min ?? 0)) / ((filter.max ?? 100) - (filter.min ?? 0))) * 100}% - 10px)`,
              }"
              @mousedown.prevent="startDrag('max', $event)"
              @touchstart.prevent="startDrag('max', $event)"
            ></div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>
