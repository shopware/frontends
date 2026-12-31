---
"@shopware/cms-base-layer": patch
---

Show a message when a product bundle is added to the cart from `SwProductCard` or `SwProductAddToCart`, or when the request fails. Cart errors about other products no longer hide the success message. Out-of-stock, purchase-step and minimum-order errors now have default English texts, and so does a bundle that is short of stock. The add-to-cart buttons show a loading state and ignore further clicks until the request ends.

`SwBaseButton` keeps keyboard focus while `loading`: it sets `aria-disabled` and ignores clicks instead of setting `disabled`.
