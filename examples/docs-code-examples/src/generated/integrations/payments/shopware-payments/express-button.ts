import {
  navigateTo,
  useSessionContext,
  useShopwareContext,
  useState,
  useUser,
} from "#imports";

import { shopwarePayments } from "./init";
import { onError } from "./on-error";
import { onApprove } from "./shared-approval";
import type { ApprovalResult } from "./shopware-payments";
import { requireElement } from "./snippet-context";

const { apiClient } = useShopwareContext();
const { refreshSessionContext } = useSessionContext();
const { isLoggedIn } = useUser();

const element = requireElement("paypal-button");
const PAYPAL_METHOD_ID = "PAYPAL_METHOD_ID";

// Lives across client-side navigation and is gone after a full page load.
// After a reload the shopper pays with the normal PayPal button.
const expressApproval = useState<ApprovalResult | null>(
  "shopware-payments-express-approval",
  () => null,
);

// The approval replaces a customer's context with a new guest,
// so a logged-in customer gets no express button.
const rendered = isLoggedIn.value
  ? null
  : await shopwarePayments.express({
      element,
      location: "cart",
      async onApprove(result) {
        // The approval registered the PayPal buyer as a guest.
        // Another click would register another one.
        element.remove();

        // result.contextToken is the guest's session. Adopt it, so that
        // checkout shows the PayPal buyer's address and shipping costs.
        if (result.contextToken) {
          apiClient.defaultHeaders["sw-context-token"] = result.contextToken;
          await refreshSessionContext();
        }

        // Nothing is ordered or paid yet. Keep the approval for the buy button.
        expressApproval.value = result;
        await navigateTo("/checkout");
      },
      onError,
    });

// null: the customer is logged in, the shop has express disabled
// for this location, or the sales channel has no PayPal method.
if (rendered === null) {
  element.hidden = true;
}

// Call this from the buy button on checkout while expressApproval has a value,
// and hide the other payment surfaces. The shared handler places the order
// and pays it with the approved provider order.
async function payExpressOrder() {
  if (!expressApproval.value) {
    return;
  }

  await onApprove(expressApproval.value, PAYPAL_METHOD_ID);
}

export { expressApproval, payExpressOrder };
