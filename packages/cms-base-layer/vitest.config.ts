import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "happy-dom",
    alias: {
      "#imports": "@shopware/composables",
    },
    coverage: {
      enabled: true,
    },
  },
});
