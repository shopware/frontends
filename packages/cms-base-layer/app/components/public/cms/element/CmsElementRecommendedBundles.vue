<script setup lang="ts">
import type {
  CmsElementProductSlider,
  CmsElementRecommendedBundles,
} from "@shopware/composables";
import { useCmsTranslations } from "@shopware/composables";
import { getTranslatedProperty } from "@shopware/helpers";
import { defu } from "defu";
import { computed, nextTick, provide, ref, useTemplateRef } from "vue";

import {
  useAddToCartNotification,
  useCart,
  useCmsElementConfig,
} from "#imports";
import type { Schemas } from "#shopware";

const props = defineProps<{
  content: CmsElementRecommendedBundles;
}>();

type Translations = {
  product: {
    recommendedBundles: string;
    showMoreBundles: string;
    addToCart: string;
  };
};

let translations: Translations = {
  product: {
    recommendedBundles: "Recommended combinations",
    showMoreBundles: "Show more",
    addToCart: "Add to cart",
  },
};

translations = defu(useCmsTranslations(), translations) as Translations;

const { getConfigValue } = useCmsElementConfig(() => props.content);
const { addProduct } = useCart();
const { addWithNotification, pendingProductId } = useAddToCartNotification();

provide("cms-block-slot-count", 4 / 3);

const title = computed(
  () => getConfigValue("title") || translations.product.recommendedBundles,
);
const showBundleName = computed(
  () => getConfigValue("showBundleName") !== false,
);

const getSliderContent = (
  products: Schemas["Product"][],
): CmsElementProductSlider => {
  const {
    border,
    boxLayout,
    cta,
    displayMode,
    elMinWidth,
    rotate,
    verticalAlign,
  } = props.content.config;

  return {
    ...props.content,
    type: "product-slider",
    config: {
      border,
      cta,
      displayMode,
      rotate,
      verticalAlign,
      boxLayout: boxLayout ?? { source: "static", value: "minimal" },
      elMinWidth: elMinWidth ?? { source: "static", value: "248px" },
      navigation: {
        source: "static",
        value: !!getConfigValue("navigationArrows"),
      },
    } as CmsElementProductSlider["config"],
    data: {
      apiAlias: "cms_product_slider",
      products,
    } as CmsElementProductSlider["data"],
  };
};

const bundles = computed(() =>
  (props.content.data ?? []).flatMap(({ bundle, bundleItems }) =>
    bundle
      ? [
          {
            bundle,
            slider: bundleItems?.length ? getSliderContent(bundleItems) : null,
          },
        ]
      : [],
  ),
);

const maxVisibleBundles = computed(() =>
  Math.max(1, getConfigValue("maxVisibleBundles") ?? 2),
);
const isExpanded = ref(false);
const visibleBundles = computed(() =>
  isExpanded.value || getConfigValue("limitInitiallyShownBundles") === false
    ? bundles.value
    : bundles.value.slice(0, maxVisibleBundles.value),
);

const bundleSections = useTemplateRef<HTMLElement[]>("bundleSections");
const showAllBundles = async () => {
  const firstRevealedIndex = visibleBundles.value.length;
  isExpanded.value = true;
  await nextTick();
  bundleSections.value?.[firstRevealedIndex]?.focus();
};

const addBundleToCart = (bundle: Schemas["Product"]) =>
  addWithNotification(bundle, () => addProduct({ id: bundle.id, quantity: 1 }));
</script>

<template>
  <div v-if="bundles.length" class="cms-element-recommended-bundles">
    <h2 class="mb-6 text-2xl font-serif text-surface-on-surface">
      {{ title }}
    </h2>
    <div class="flex flex-col gap-10">
      <section
        v-for="{ bundle, slider } of visibleBundles"
        ref="bundleSections"
        :key="bundle.id"
        :aria-label="getTranslatedProperty(bundle, 'name')"
        tabindex="-1"
        data-testid="recommended-bundle"
      >
        <h3
          v-if="showBundleName"
          class="mb-4 text-lg font-bold text-surface-on-surface"
        >
          {{ getTranslatedProperty(bundle, "name") }}
        </h3>
        <div class="grid gap-6 lg:grid-cols-4">
          <CmsElementProductSlider
            v-if="slider"
            class="min-w-0 lg:col-span-3"
            :content="slider"
            show-variant-options
          />
          <div class="flex flex-col gap-4">
            <SwListingProductPrice :product="bundle" />
            <SwBaseButton
              block
              :disabled="
                !bundle.available ||
                (!!pendingProductId && pendingProductId !== bundle.id)
              "
              :loading="pendingProductId === bundle.id"
              data-testid="add-bundle-to-cart-button"
              @click="addBundleToCart(bundle)"
            >
              {{ translations.product.addToCart }}
            </SwBaseButton>
          </div>
        </div>
      </section>
    </div>
    <div
      v-if="visibleBundles.length < bundles.length"
      class="mt-8 flex justify-center"
    >
      <SwBaseButton variant="outline" @click="showAllBundles">
        {{ translations.product.showMoreBundles }}
      </SwBaseButton>
    </div>
  </div>
</template>
