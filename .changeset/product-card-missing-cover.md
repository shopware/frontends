---
"@shopware/cms-base-layer": patch
---

`SwProductCardImage` shows the image placeholder for a product without a cover. Before, `NuxtImg` built a `srcset` from the missing URL, so the browser requested `/undefined` and showed a broken image.
