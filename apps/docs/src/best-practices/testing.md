---
head:
  - - meta
    - name: og:title
      content: "Best practices: Testing"
  - - meta
    - name: og:description
      content: "Collection of good practices to help you provide a reliable application."
  - - meta
    - name: og:image
      content: "https://frontends-og-image.vercel.app/Best%20practices:%20**Testing**.png"
nav:
  position: 10
---

# Testing

This section covers the most important aspects of testing a Shopware Frontends storefront.

- [E2E Testing with Playwright](./testing/e2e-testing.md) - run one Playwright suite against any storefront by its URL, organise specs by shop area, turn optional features off with flags, and keep test ids as a contract between specs and templates.
- [A/B Testing](./testing/ab-testing.md) - compare two variants of a component without bloating the bundle, and keep the variants small and easy to remove.
- [Accessibility Testing](./testing/accessibility-testing.md) - scan pages with axe-core inside Playwright tests, and run the suite's accessibility checks against any storefront URL.
