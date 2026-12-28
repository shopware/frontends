---
"@shopware/cms-base-layer": patch
---

The customer group registration page renders `AccountRegistrationForm` only when the app provides that component, and no longer passes the SVG-only `focusable` attribute to the sort dropdown's chevron image.
