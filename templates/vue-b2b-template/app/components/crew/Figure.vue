<script setup lang="ts">
const { kit, excluded } = defineProps<{
  kit: CrewKit;
  excluded: string[];
}>();

const pieces = computed(() =>
  kit.pieces.filter(({ productNumber }) => !excluded.includes(productNumber)),
);

const stage = useTemplateRef("stage");
const { elementX, elementY, elementWidth, elementHeight, isOutside } =
  useMouseInElement(stage);
const reducedMotion = usePreferredReducedMotion();

const tilt = computed(() => {
  if (
    isOutside.value ||
    !elementWidth.value ||
    reducedMotion.value === "reduce"
  ) {
    return { "--x": 0, "--y": 0 };
  }
  return {
    "--x": elementX.value / elementWidth.value - 0.5,
    "--y": elementY.value / elementHeight.value - 0.5,
  };
});
</script>

<template>
  <div
    ref="stage"
    role="img"
    class="figure"
    :style="tilt"
    :aria-label="$t('b2b.crew.figure', { kit: $t(`b2b.crew.kits.${kit.id}`) })"
  >
    <span class="shadow" />
    <span
      v-for="(piece, index) in pieces"
      :key="`${piece.image}-${piece.left}`"
      class="piece"
      :class="[`from-${piece.enter}`, { blend: piece.blend }]"
      :style="{
        left: `${piece.left}%`,
        top: `${piece.top}%`,
        width: `${piece.width}%`,
        '--depth': `${piece.depth}px`,
        '--delay': `${index * 55}ms`,
      }"
    >
      <img
        :src="`/kit/${piece.image}.webp`"
        alt=""
        class="block w-full"
        :style="{ rotate: `${piece.rotate ?? 0}deg` }"
        fetchpriority="high"
      />
    </span>
  </div>
</template>

<style scoped>
.figure {
  position: relative;
  aspect-ratio: 344 / 620;
}

.shadow {
  position: absolute;
  inset: auto 14% -1.5% 14%;
  height: 5%;
  border-radius: 50%;
  background: radial-gradient(rgb(8 22 45 / 0.45), transparent 70%);
}

.piece {
  position: absolute;
  filter: drop-shadow(0 6px 8px rgb(8 22 45 / 0.28));
  translate: calc(var(--x) * var(--depth)) calc(var(--y) * var(--depth));
  transition: translate 0.35s cubic-bezier(0.16, 1, 0.3, 1);
  animation: arrive 0.75s cubic-bezier(0.16, 1, 0.3, 1) var(--delay) backwards;
}

.blend {
  filter: none;
  mix-blend-mode: multiply;
}

.from-top {
  --from: 0, -160px;
}
.from-bottom {
  --from: 0, 120px;
}
.from-left {
  --from: -180px, 0;
}
.from-right {
  --from: 180px, 0;
}

@keyframes arrive {
  from {
    opacity: 0;
    transform: translate(var(--from));
  }
}

@media (prefers-reduced-motion: reduce) {
  .piece {
    animation: none;
    transition: none;
  }
}
</style>
