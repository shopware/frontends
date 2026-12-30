---
"@shopware/nuxt-module": patch
---

Fix an HTTP 500 on server-rendered pages when the request has an invalid or wildcard `Accept-Language` header, such as `*`. `browserLocale` now falls back to `en-US`.
