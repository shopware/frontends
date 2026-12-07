import { test as base } from "@playwright/test";

import config from "../e2e.config";
import { FEATURES, isFeature } from "../utils/e2e-config";

const FLAG_TAG = "@ff:";

const unknownFeatures = Object.keys(config.features ?? {}).filter(
  (key) => !isFeature(key),
);
if (unknownFeatures.length) {
  throw new Error(
    `Unknown feature in e2e.config.ts: ${unknownFeatures.join(", ")}. Known flags: ${FEATURES.join(", ")}.`,
  );
}

export const test = base.extend<{ featureFlags: void }>({
  featureFlags: [
    // oxlint-disable-next-line no-empty-pattern
    async ({}, use, testInfo) => {
      for (const tag of testInfo.tags) {
        if (!tag.startsWith(FLAG_TAG)) continue;
        const flag = tag.slice(FLAG_TAG.length);
        if (!isFeature(flag)) {
          throw new Error(
            `Unknown feature flag tag ${tag}. Known flags: ${FEATURES.join(", ")}.`,
          );
        }
        testInfo.skip(
          config.features?.[flag] === false,
          `feature ${flag} disabled in e2e.config.ts`,
        );
      }
      await use();
    },
    { auto: true },
  ],
});
