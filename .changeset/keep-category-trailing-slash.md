---
"@shopware/composables": patch
---

`useInternationalization().formatLink` keeps the trailing slash of the path it is given. `localePath` from `@nuxtjs/i18n` 10.8 strips it, which turned category links such as `/Sofas/` into `/Sofas`, a path the Store API does not resolve, so every category page rendered a 404.
