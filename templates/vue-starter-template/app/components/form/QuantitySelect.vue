<script setup lang="ts">
const qty = defineModel<number>({
  required: true,
});

const { size = "large" } = defineProps<{
  size?: "small" | "large";
}>();

const { t } = useI18n();
const inputId = useId();

// An emptied number input reports "", which `v-model` would store in a
// number. Keep the last number instead.
function onQtyInput(event: Event) {
  const value = (event.target as HTMLInputElement).valueAsNumber;
  if (!Number.isNaN(value)) qty.value = value;
}

function increaseQty() {
  qty.value++;
}

function decreaseQty() {
  if (qty.value > 1) {
    qty.value--;
  }
}

const sizeClasses = {
  small: "w-8 h-8",
  large: "w-10 h-10",
};
</script>
<template>
  <div
    class="rounded outline outline-1 outline-offset-[-1px] outline-outline-outline inline-flex"
  >
    <button
      :class="sizeClasses[size]"
      class="bg-surface-surface border-0 border-r-1 cursor-pointer hover:bg-brand-tertiary-hover font-semibold"
      type="button"
      :aria-label="t('form.quantitySelect.decreaseButton')"
      @click="decreaseQty"
    >
      -
    </button>
    <div
      class="bg-white border-l border-r border-outline-outline inline-flex flex-col justify-center items-center"
    >
      <input
        :id="inputId"
        :class="sizeClasses[size]"
        class="self-stretch text-center justify-start text-surface-on-surface text-xs font-bold leading-[18px] appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        type="number"
        :value="qty"
        @input="onQtyInput"
        :name="inputId"
        :aria-label="t('form.quantitySelect.label')"
      />
    </div>
    <button
      :class="sizeClasses[size]"
      class="w-10 bg-surface-surface border-0 border-l-1 cursor-pointer hover:bg-brand-tertiary-hover font-semibold"
      type="button"
      :aria-label="t('form.quantitySelect.increaseButton')"
      @click="increaseQty"
    >
      +
    </button>
  </div>
</template>
