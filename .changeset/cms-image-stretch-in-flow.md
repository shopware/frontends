---
"@shopware/cms-base-layer": patch
---

`CmsElementImage` keeps an image or video in the stretch display mode in the flow, at full width and its natural height, as the Storefront does. It was positioned absolutely like a cover image, but the stretch mode has no min-height, so its container collapsed to a height of 0 and the image was invisible.
