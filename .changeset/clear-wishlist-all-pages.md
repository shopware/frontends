---
"@shopware/composables": patch
---

`useWishlist().clearWishlist` removes all products of a logged-in customer. Before, it removed only the products of the page that was loaded last, so a wishlist with more than one page was not empty afterwards.
