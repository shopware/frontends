<script setup lang="ts">
const kitId = defineModel<CrewKit["id"]>({ required: true });
const name = useId();
const kits = crewKits;
</script>

<template>
  <fieldset>
    <legend class="mb-3 font-semibold">{{ $t("b2b.crew.kit") }}</legend>
    <div class="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      <label
        v-for="kit in kits"
        :key="kit.id"
        class="kit-option flex min-h-12 cursor-pointer items-center gap-3 rounded px-4 font-semibold"
      >
        <input
          v-model="kitId"
          type="radio"
          class="sr-only"
          :name="name"
          :value="kit.id"
        />
        <span
          class="size-4 rounded-full border border-white/60"
          :style="{ backgroundColor: kit.color }"
          aria-hidden="true"
        />
        {{ $t(`b2b.crew.kits.${kit.id}`) }}
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.kit-option {
  border: 2px solid currentcolor;
  transition:
    background-color 0.2s,
    color 0.2s;
}

.kit-option:hover {
  background: rgb(255 255 255 / 0.25);
}

.kit-option:has(:checked) {
  border-color: #fff;
  background: #fff;
  color: #0b1d36;
}

.kit-option:has(:focus-visible) {
  outline: 3px solid var(--stage-text);
  outline-offset: 3px;
}
</style>
