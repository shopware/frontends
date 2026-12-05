---
"@shopware/helpers": minor
---

Add `resolveCmsNavigationUrl(url, prefix)`. It resolves a CMS rich-text category link of the form `<segment>/navigation/<id>` (optionally followed by `#`, a query or a fragment), where `<segment>` is the Shopware SEO placeholder or a language code such as `en-GB`, to a prefixed storefront path, e.g. `en-GB/navigation/abc` with prefix `de-DE` → `/de-DE/navigation/abc`. Every other URL (absolute, protocol-relative, `mailto:`, anchors, other relative paths) is returned unchanged, and the result can never carry a URL scheme. It applies no length limit; callers decide how to handle overlong input.
