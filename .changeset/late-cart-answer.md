---
"@shopware/composables": patch
---

`useCart` no longer shows an old cart after a login or logout. The answer to a request sent before it, such as `refreshCart` or `addProduct`, could arrive last and replace the new cart on the screen until the next reload. Such an answer is now dropped, and the call returns the current cart. A cart passed to `refreshCart(newCart)` is not replaced by an older read.
