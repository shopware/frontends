<script setup lang="ts">
import {
  type UrlRouteOutput,
  getSmallestThumbnailUrl,
  isProductOnSale,
  isProductTopSeller,
} from "@shopware/helpers";

import type { Schemas } from "#shopware";

const { product, isLoading, toggleWishlist } = defineProps<{
  product: Schemas["Product"];
  translations: {
    product: {
      badges: { topseller: string };
      addToWishlist: string;
      removeFromWishlist: string;
    };
  };
  isInWishlist: boolean;
  isLoading: boolean;
  toggleWishlist: () => Promise<void>;
  productLink: UrlRouteOutput;
}>();

const cutout = computed(() => getProductCutout(product));
const cover = computed(
  () =>
    product.cover?.media?.url || getSmallestThumbnailUrl(product.cover?.media),
);
const placeholder = useImagePlaceholder();
const hasBadge = computed(
  () => isProductTopSeller(product) || isProductOnSale(product),
);

const { isLoggedIn } = useUser();
const loginModal = inject<{
  open: (options?: { onSuccess?: () => void | Promise<void> }) => void;
} | null>("loginModal", null);

function handleWishlistClick() {
  if (isLoggedIn.value || !loginModal) {
    toggleWishlist();
    return;
  }
  loginModal.open({ onSuccess: toggleWishlist });
}
</script>

<template>
  <div
    class="group relative aspect-[5/4] self-stretch overflow-hidden rounded bg-plate transition-colors duration-300 hover:bg-signal"
  >
    <RouterLink :to="productLink" class="b2b-card-link block h-full">
      <img
        v-if="cutout"
        :src="cutout"
        :alt="product.translated.name"
        loading="lazy"
        data-testid="product-box-img"
        class="h-full w-full object-contain p-6 drop-shadow-[0_12px_12px_rgb(8_22_45/0.28)] transition-transform duration-500 motion-safe:group-hover:scale-108 motion-safe:group-hover:-rotate-3"
      />
      <NuxtImg
        v-else-if="cover"
        preset="productCard"
        class="h-full w-full object-cover"
        :src="cover"
        :alt="product.translated.name"
        width="500"
        height="400"
        densities="1x"
        loading="lazy"
        data-testid="product-box-img"
      />
      <img
        v-else
        class="h-full w-full object-cover"
        :src="placeholder"
        :alt="product.translated.name"
        loading="lazy"
        data-testid="product-box-img"
      />
    </RouterLink>

    <span
      v-if="hasBadge"
      class="absolute left-3 top-3 rounded bg-ink px-2 py-1 text-xs font-bold text-white"
    >
      {{ translations.product.badges.topseller }}
    </span>

    <ClientOnly>
      <button
        type="button"
        class="absolute right-3 top-3 grid size-11 place-items-center rounded bg-white text-ink"
        :aria-label="
          isInWishlist
            ? translations.product.removeFromWishlist
            : translations.product.addToWishlist
        "
        :disabled="isLoading"
        data-testid="product-box-toggle-wishlist-button"
        :data-in-wishlist="isInWishlist"
        @click="handleWishlistClick"
      >
        <SwWishlistIcon :filled="isInWishlist" />
      </button>
    </ClientOnly>
  </div>
</template>
