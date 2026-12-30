---
head:
  - - meta
    - name: og:title
      content: "Integrations: Broadcasting - Shopware Frontends"
  - - meta
    - name: og:description
      content: "Example of usage broadcasting"
  - - meta
    - name: og:image
      content: "https://frontends-og-image.vercel.app/Integration:%20**Broadcasting**?fontSize=100px"
---

# Broadcasting

The Broadcast Channel API lets open tabs of the same shop send messages to each other. You can use it to keep the cart and the session in sync between tabs.

In a Vue app, use [`useBroadcastChannel`](https://vueuse.org/core/useBroadcastChannel/) from VueUse.

## Synchronizing changes between tabs

This composable sends every cart and session response of the API client to the other tabs. They show the new data without a request of their own.

<!-- automd:file src="examples/docs-code-examples/app/composables/useBroadcastChannelSync.ts" code -->

```ts [useBroadcastChannelSync.ts]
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
```

<!-- /automd -->

To use it in a Nuxt project with the [Nuxt module](../../packages/nuxt-module.html):

1. Add `@vueuse/core` to your dependencies, if it is not there yet.
2. Save the code as `app/composables/useBroadcastChannelSync.ts`.
3. Call `useBroadcastChannelSync()` once, in `app.vue`.

## Good to know

- A login or logout changes the context token. The composable passes the new token on. Without it, the next request of another tab uses the old session.
- The other tabs show the data as it was sent. A tab in another language shows the texts in the language of the first tab until it loads its own data.
- A message can make the browser load a page again when a user goes back to it. See [Broadcasting and BFCache compatibility](../../resources/troubleshooting.html#broadcasting-and-bfcache-compatibility).
