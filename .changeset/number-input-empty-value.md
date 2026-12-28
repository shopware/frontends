---
"@shopware/cms-base-layer": patch
---

`SwQuantitySelect` and `SwFilterPrice` keep the last number when their number input is emptied, instead of storing an empty string in a numeric model
