---
"@shopware/helpers": patch
---

`getCanonicalPathForTechnicalPath` keeps the trailing slash of the SEO path. Category SEO paths end in `/`, so a redirect from `/navigation/<id>` went to `/Sofas` instead of `/Sofas/` and showed a 404.
