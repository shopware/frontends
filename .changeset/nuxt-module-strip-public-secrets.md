---
"@shopware/nuxt-module": minor
---

Security hardening: secret-like keys are no longer exposed in `runtimeConfig.public.shopware`. The module used to copy every `shopware` module option into public runtime config, which is serialized into the page payload, so Admin API credentials placed next to `endpoint` and `accessToken` reached every visitor.

Secret-like keys are now removed from public config at any depth, case-insensitively, whether they come from the module options or from `runtimeConfig.public.shopware`. They include keys containing `clientId`, `secret`, `password`, `privateKey`, `apiKey`, `accessKeyId` or `authorization`, keys starting with `adminApi`, `*Token` keys other than `accessToken` and `shopwareAccessToken`, and `username` under a credentials-like parent. Their build-time values are moved to private `runtimeConfig.shopware`, without overriding values already set there. Secret-like keys inside array entries are not moved; they are in private config only if they came from the module options. The module logs a warning with the path of each one. `accessToken`, `endpoint`, `devStorefrontUrl` and the other options the module reads on the client stay public.

**Migration:** if you set one of these keys at runtime through a per-key `NUXT_PUBLIC_SHOPWARE_*` environment variable, that variable is now ignored, because Nitro only applies env vars to keys that exist in the built config. The private copy then holds only the build-time placeholder, often `""`. Rename the variable to `NUXT_SHOPWARE_*` (for example `NUXT_PUBLIC_SHOPWARE_ADMIN_API_SECRET` becomes `NUXT_SHOPWARE_ADMIN_API_SECRET`) and read the value on the server from `useRuntimeConfig().shopware`. The warning names both variables for each key.

The check runs at build time only. A JSON-valued `NUXT_PUBLIC_SHOPWARE*` variable on a parent key that is still public, and modules that write to `public.shopware` later, are not filtered. Keep secrets in private `runtimeConfig`, set them with `NUXT_*` (never `NUXT_PUBLIC_*`) environment variables, and read them only in `server/` routes.
