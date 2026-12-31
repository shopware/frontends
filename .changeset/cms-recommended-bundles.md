---
"@shopware/cms-base-layer": minor
"@shopware/composables": minor
---

Add `CmsBlockRecommendedBundles` and `CmsElementRecommendedBundles`, which render the `recommended-bundles` CMS block of the Shopware Commercial Product Bundles feature. Before, the block rendered nothing in production. The product cards in a bundle show the options of their variant, for example "Size: M"; `SwProductCard` and `CmsElementProductSlider` have a new `showVariantOptions` prop for this, off by default. `@shopware/composables` exports the matching types.
