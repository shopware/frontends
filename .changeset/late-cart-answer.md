---
"@shopware/composables": patch
---

`refreshCart` in `useCart` no longer shows an old cart after a login or logout. An answer to a request sent before it could arrive last and replace the new cart on the screen until the next reload. A cart passed to `refreshCart(newCart)` is kept in the same way.
