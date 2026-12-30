---
"@shopware/nuxt-module": patch
---

Fix `#shopware` types in projects that do not list `@shopware/api-client` themselves. `Schemas` and `operations` were `any` there, so type errors stayed hidden. The module now references its own `shopware.d.ts` in place instead of copying it into `.nuxt`.

If your project lists another version of `@shopware/api-client` and has no `shopware.d.ts` of its own, `#shopware` now has the types of the version the module uses.
