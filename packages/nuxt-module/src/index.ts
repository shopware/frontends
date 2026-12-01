import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { addCustomTab } from "@nuxt/devtools-kit";
/**
 * @module @shopware/nuxt3
 */
import {
  addPlugin,
  addTypeTemplate,
  createResolver,
  defineNuxtModule,
  useLogger,
} from "@nuxt/kit";
import { defu } from "defu";

import {
  isConfigDeprecated,
  runtimeConfigEnvName,
  stripSecretConfigKeys,
} from "./utils";
const MODULE_ID = "@shopware/nuxt3";

export default defineNuxtModule<ShopwareNuxtOptions>({
  meta: {
    name: MODULE_ID,
    configKey: "shopware",
  },
  async setup(options: ShopwareNuxtOptions, nuxt) {
    const logger = useLogger(MODULE_ID);
    const resolver = createResolver(import.meta.url);

    nuxt.options.runtimeConfig.shopware = defu(
      nuxt.options.runtimeConfig.shopware || {},
      options || {},
    );
    // Public runtime config is serialized into the page payload, so anything
    // secret-like (Admin API credentials, passwords...) is removed from it and
    // moved to the private `runtimeConfig.shopware`, where values already set
    // there win. This runs at build time only: NUXT_PUBLIC_* env vars applied
    // at runtime are not filtered.
    const {
      config: publicShopwareConfig,
      stripped,
      strippedPaths,
    } = stripSecretConfigKeys(
      defu(nuxt.options.runtimeConfig.public.shopware || {}, options || {}),
      "shopware",
    );
    nuxt.options.runtimeConfig.public.shopware = publicShopwareConfig;
    if (strippedPaths.length) {
      nuxt.options.runtimeConfig.shopware = defu(
        nuxt.options.runtimeConfig.shopware,
        stripped,
      );
    }
    for (const path of strippedPaths) {
      // Nitro only applies an env var to a key that exists in the built
      // config, so a NUXT_PUBLIC_* variable for a stripped key is now ignored
      // and the private copy keeps its build-time value (often "").
      const location = path.includes("[")
        ? "Values inside arrays are not moved: check that it is set in private `runtimeConfig.shopware` (module options already are). "
        : `Its build-time value is kept in private \`runtimeConfig.shopware\`. If you set it at runtime through ${runtimeConfigEnvName(`public.${path}`)}, rename that variable to ${runtimeConfigEnvName(path)}: the public one is now ignored. `;
      logger.warn(
        `Removed "${path}" from public runtime config: it looks like a secret and public config is sent to every visitor's browser. ` +
          location +
          `Read it only in \`server/\` routes, from \`useRuntimeConfig().shopware\`, and set secrets through NUXT_SHOPWARE_* (never NUXT_PUBLIC_*) environment variables. ` +
          `See https://developer.shopware.com/frontends/best-practices/deployment.html#credentials-and-secrets`,
      );
    }
    const resolvedPublicShopwareConfig = nuxt.options.runtimeConfig.public
      .shopware as ShopwareNuxtOptions;
    const resolvedPrivateShopwareConfig = nuxt.options.runtimeConfig
      .shopware as ShopwareNuxtOptions;

    if (
      isConfigDeprecated(resolvedPublicShopwareConfig) ||
      isConfigDeprecated(resolvedPrivateShopwareConfig)
    ) {
      logger.warn(
        "You are using deprecated configuration (shopwareEndpoint or shopwareAccessToken). 'shopware' prefix is not needed anymore. Please update your _nuxt.config.ts_ ",
      );
    }
    if (
      resolvedPublicShopwareConfig?.apiClientConfig?.timeout !== undefined ||
      resolvedPrivateShopwareConfig?.apiClientConfig?.timeout !== undefined
    ) {
      logger.warn(
        "shopware.apiClientConfig is deprecated and will be removed in the next major. Move timeout to runtimeConfig.apiClientConfig or runtimeConfig.public.apiClientConfig.",
      );
    }
    const envPublicEndpoint =
      process.env.NUXT_PUBLIC_SHOPWARE_ENDPOINT ||
      process.env.NUXT_PUBLIC_SHOPWARE_SHOPWARE_ENDPOINT;
    const envPrivateEndpoint =
      process.env.NUXT_SHOPWARE_ENDPOINT ||
      process.env.NUXT_SHOPWARE_SHOPWARE_ENDPOINT;

    const csrEndpoint =
      envPublicEndpoint ||
      resolvedPublicShopwareConfig?.endpoint ||
      resolvedPublicShopwareConfig?.shopwareEndpoint;

    const ssrEndpoint =
      envPrivateEndpoint ||
      resolvedPrivateShopwareConfig?.endpoint ||
      resolvedPrivateShopwareConfig?.shopwareEndpoint ||
      csrEndpoint;

    if (ssrEndpoint) {
      nuxt.options.runtimeConfig.shopware = defu(
        nuxt.options.runtimeConfig.shopware || {},
        {
          endpoint: ssrEndpoint,
        },
      );
    }

    if (ssrEndpoint) {
      logger.info(`You are using SSR Shopware API endpoint: ${ssrEndpoint}`);
    }
    logger.info(`CSR Shopware API endpoint: ${csrEndpoint}`);
    addPlugin({
      src: resolver.resolve("../plugin.ts"),
    });

    const projectShopwareTypes = resolve(nuxt.options.rootDir, "shopware.d.ts");
    // Register `#shopware` in every type-check context, not just the app one.
    const shopwareTypeContexts = {
      nuxt: true,
      nitro: true,
      node: true,
      shared: true,
    };
    if (existsSync(projectShopwareTypes)) {
      // Reference the project's file in place so its relative imports keep resolving.
      const referencePath = projectShopwareTypes.replace(/\\/g, "/");
      addTypeTemplate(
        {
          filename: "shopware.d.ts",
          getContents: () => `/// <reference path="${referencePath}" />\n`,
        },
        shopwareTypeContexts,
      );
    } else {
      addTypeTemplate(
        {
          filename: "shopware.d.ts",
          src: resolver.resolve("../shopware.d.ts"),
        },
        shopwareTypeContexts,
      );
    }

    addCustomTab({
      name: "shopware-frontends",
      title: "Shopware Frontends",
      icon: "fa6-brands:shopware",
      view: {
        type: "iframe",
        src: "https://developer.shopware.com/frontends/",
      },
    });

    addCustomTab({
      name: "shopware-cms",
      title: "CMS Elements",
      icon: "carbon:assembly-cluster",
      view: {
        type: "iframe",
        src: "https://developer.shopware.com/frontends/guides/cms/",
      },
    });
  },
});

// Shared with plugin.ts, which templates compile without the nuxt/schema augmentation.
export type ApiClientRuntimeConfig = {
  headers?: Record<string, string>;
  /** Milliseconds to wait for response headers. A numeric string is coerced. */
  timeout?: number | string;
};

export type ShopwareNuxtOptions = {
  /**
   * Endpoint for your shopware backend.
   *
   * Default demo store: "https://demo-frontends.swstage.store/"
   */
  endpoint?: string;
  shopwareEndpoint?: string;
  accessToken?: string;
  shopwareAccessToken?: string;
  devStorefrontUrl?: string;
  /**
   * Read last. Positive milliseconds, or a numeric string.
   *
   * @deprecated Use `runtimeConfig.apiClientConfig` or
   * `runtimeConfig.public.apiClientConfig`. Removed in the next major.
   */
  apiClientConfig?: {
    timeout?: number | string;
  };
  /**
   * Use user context in SSR mode. Warning: with wrong edge caching it can cause serving another user's data.
   * Use when edge caching is configured properly.
   *
   * @default false
   */
  useUserContextInSSR?: boolean;
  /**
   * Read Store API data through cacheable GET routes. Only a session that
   * looks like a fresh default guest uses GET. Every other session stays on
   * POST.
   *
   * Needs Shopware 6.7.6 or newer.
   *
   * @default false
   */
  cacheableReads?: boolean;
};
