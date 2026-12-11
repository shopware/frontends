import { shopwarePayments } from "./init";
import { onError } from "./on-error";
import { onApprove } from "./shared-approval";
import { requireElement } from "./snippet-context";

const element = requireElement("paypal-button");
const PAYPAL_METHOD_ID = "PAYPAL_METHOD_ID";

const rendered = await shopwarePayments.express({
  element,
  location: "cart",
  async onApprove(result) {
    // The approval registered the PayPal buyer as a guest.
    // Another click would register another one.
    element.remove();

    // result.contextToken is the guest's session. The shared handler
    // adopts it before it places the order.
    await onApprove(result, PAYPAL_METHOD_ID);
  },
  onError,
});

// null: the shop has express disabled for this location,
// or the sales channel has no PayPal method.
if (rendered === null) {
  element.hidden = true;
}
