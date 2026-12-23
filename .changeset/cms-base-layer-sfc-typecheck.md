---
"@shopware/cms-base-layer": patch
---

Fix template and script issues found by type-checking the layer's Vue components:

- `FrontendAccountCustomerGroupRegistrationPage` imports its Nuxt and composable helpers explicitly
- `SwContactForm` no longer sets an invalid `type` attribute on its `<textarea>`
- `SwSlider` slides carry the offset as `data-index` instead of a non-standard `index` attribute
- `CmsElementImageGallery3dPlaceholder` uses the SVG 2 `href` instead of `xlink:href`
- unused bindings removed from `SwProductCard`, `SwProductListingFilters`, `SwProductListingFiltersHorizontal`, `SwVariantConfigurator` and `CmsElementText`
