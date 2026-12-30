---
"@shopware/api-client": patch
---

Fix a session that was lost right after a login or logout. A response to a request sent before it could arrive later and bring the old `sw-context-token` back. The client now ignores a response that only repeats the token it had when the request was sent.
