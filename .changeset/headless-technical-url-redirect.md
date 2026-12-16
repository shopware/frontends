---
"@shopware/composables": patch
---

`useNavigationSearch` finds the SEO URL of a technical path like `/detail/<id>` on a headless sales channel too. These channels store it under `/store-api/product/<id>`, so the lookup found nothing and the page did not redirect to its SEO URL. It also resolves the customer group registration page, by its headless SEO URL and by its technical path `/customer-group-registration/<id>`.
