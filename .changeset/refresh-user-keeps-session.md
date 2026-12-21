---
"@shopware/composables": patch
---

`useUser().refreshUser` clears the user only when the session is logged out (`FRAMEWORK__ROUTING_CUSTOMER_NOT_LOGGED_IN` or `CHECKOUT__CUSTOMER_NOT_LOGGED_IN`). It refreshes the session context first, so the next `useUser()` call cannot copy the old customer back. Before, any error cleared the user. A B2B employee was then sent to the login page, because B2B Components deny them `/account/customer`. A network error did the same. The error is still thrown, so an app that needs the old behaviour can handle any failure in its own `catch`. The types do not change.
