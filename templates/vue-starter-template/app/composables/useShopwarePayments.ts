import { createSharedComposable } from "@vueuse/core";

import type {
  ShopwarePaymentsClient,
  ShopwarePaymentsLibrary,
} from "../types/shopware-payments";
import { SHOPWARE_PAYMENTS_SCRIPT_URL } from "../utils/shopwarePaymentsSurface";

let scriptPromise: Promise<ShopwarePaymentsLibrary> | null = null;
let loadedScriptUrl = "";

function shopwareBaseUrl(endpoint: string): string {
  return endpoint.replace(/\/store-api\/?$/i, "");
}

function loadShopwarePaymentsScript(
  scriptUrl: string,
): Promise<ShopwarePaymentsLibrary> {
  if (scriptPromise && loadedScriptUrl === scriptUrl) return scriptPromise;
  loadedScriptUrl = scriptUrl;

  scriptPromise = new Promise((resolve, reject) => {
    const finish = () => {
      const library = window.ShopwarePayments;
      if (!library) {
        scriptPromise = null;
        reject(new Error("ShopwarePayments did not register on window"));
        return;
      }
      resolve(library);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${scriptUrl}"]`,
    );
    if (existing) {
      if (window.ShopwarePayments) {
        finish();
        return;
      }
      existing.addEventListener("load", finish, { once: true });
      existing.addEventListener(
        "error",
        () => {
          scriptPromise = null;
          reject(new Error("ShopwarePayments script failed to load"));
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.addEventListener("load", finish, { once: true });
    script.addEventListener(
      "error",
      () => {
        scriptPromise = null;
        reject(new Error("ShopwarePayments script failed to load"));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });

  return scriptPromise;
}

function useShopwarePaymentsClient() {
  const client = shallowRef<ShopwarePaymentsClient | null>(null);
  const generation = ref(0);
  const failed = ref(false);
  const active = ref(false);
  let initSequence = 0;

  const runtimeConfig = useRuntimeConfig();
  const { currency, sessionContext } = useSessionContext();

  const sessionKey = computed(() => {
    const context = sessionContext.value;
    return [
      context?.token ?? "",
      context?.salesChannel?.id ?? "",
      currency.value?.isoCode ?? "",
    ].join(":");
  });

  async function init() {
    if (!active.value || import.meta.server) return;

    const sequence = ++initSequence;
    const endpoint = runtimeConfig.public.shopware?.endpoint;
    const accessKey = runtimeConfig.public.shopware?.accessToken;
    const context = sessionContext.value;
    const salesChannelId = context?.salesChannel?.id;
    const contextToken = context?.token;
    const currencyCode = currency.value?.isoCode;
    const shopId = runtimeConfig.public.shopwarePayments?.shopId;
    const scriptUrl =
      runtimeConfig.public.shopwarePayments?.scriptUrl ||
      SHOPWARE_PAYMENTS_SCRIPT_URL;

    if (
      !endpoint ||
      !accessKey ||
      !salesChannelId ||
      !contextToken ||
      !currencyCode
    ) {
      return;
    }

    try {
      const library = await loadShopwarePaymentsScript(scriptUrl);
      const next = await library.init({
        storefrontUrl: shopwareBaseUrl(endpoint),
        salesChannelId,
        storeApi: {
          accessKey,
          contextToken,
        },
        currencyCode,
        ...(shopId ? { shopId } : {}),
      });
      if (sequence !== initSequence) return;
      client.value = next;
      generation.value += 1;
      failed.value = false;
    } catch (error) {
      if (sequence !== initSequence) return;
      client.value = null;
      failed.value = true;
      console.error("ShopwarePayments setup failed", error);
    }
  }

  function activate() {
    if (import.meta.server) return;
    active.value = true;
    void init();
  }

  watch(sessionKey, () => {
    if (!active.value) return;
    void init();
  });

  return {
    activate,
    client,
    generation,
    failed,
  };
}

export const useShopwarePayments = createSharedComposable(
  useShopwarePaymentsClient,
);
