import { useBroadcastChannel } from "@vueuse/core";
import { onScopeDispose, watch } from "vue";

import { useCart, useSessionContext, useShopwareContext } from "#imports";
import type { Schemas } from "#shopware";

type SharedState = Schemas["Cart"] | Schemas["SalesChannelContext"];

/** Keeps the cart and the session in sync between open tabs. */
export function useBroadcastChannelSync() {
  const { apiClient } = useShopwareContext();
  const { refreshCart } = useCart();
  const { setContext } = useSessionContext();
  const { data, post } = useBroadcastChannel<SharedState, SharedState>({
    name: "shopware",
  });

  // Send every cart and session response to the other tabs.
  const stopSending = apiClient.hook("onSuccessResponse", (response) => {
    const state = response._data as SharedState | undefined;
    // Skip a late response from before a login or logout.
    if (state?.token !== apiClient.defaultHeaders["sw-context-token"]) return;
    if (
      state?.apiAlias === "cart" ||
      state?.apiAlias === "sales_channel_context"
    ) {
      post(state);
    }
  });
  onScopeDispose(stopSending);

  // Show what another tab has sent.
  watch(data, (state) => {
    if (state?.apiAlias === "cart") {
      refreshCart(state);
    } else if (state?.apiAlias === "sales_channel_context" && state.token) {
      // A login or logout in the other tab has changed the token.
      apiClient.defaultHeaders["sw-context-token"] = state.token;
      setContext(state);
    }
  });
}
