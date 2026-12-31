---
"@shopware/composables": patch
---

`useCmsElementImage` gives a cover image without a `minHeight` a min-height of 340px, as the Storefront does. Shopware saves an empty `minHeight` for image elements, and blocks such as "Three columns, images" preset their images to the cover display mode, so these images rendered with a height of 0 and were invisible.
