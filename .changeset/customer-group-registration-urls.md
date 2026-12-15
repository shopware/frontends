---
"@shopware/helpers": minor
---

Support the customer group registration page. `getFrontendRouteName` maps its headless route name `store-api.customer-group-registration.config`. `getRouteFromPathInfo` and `getHeadlessPathInfo` know its technical path `/customer-group-registration/<id>`, which the Administration shows to merchants.

`isTechnicalPath` now returns `true` for paths under `/customer-group-registration/`. The types `RouteNameFromPathInfo` and `HeadlessRouteName` get the new route names, so an exhaustive `switch` over them needs a new case.
