---
"@shopware/helpers": patch
---

`getBackgroundImageUrl` appends its parameters with `&` when the URL already has a query, and keeps parentheses in a quoted URL. Before, a Shopware media URL such as `image.jpg?ts=1596695076` became `image.jpg?ts=1596695076?width=1000&fit=crop,smart`, so the size was lost, and `image_(1).jpg` was cut off to `image_(1`, so the background image was missing.
