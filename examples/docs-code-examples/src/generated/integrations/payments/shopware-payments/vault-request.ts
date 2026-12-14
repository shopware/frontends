import { useUser } from "#imports";

import { cartCheckout } from "./checkout";
import { shopwarePayments } from "./init";
import { onError } from "./on-error";
import { onApprove } from "./shared-approval";
import type { VaultableCheckoutPayload } from "./shopware-payments";
import { requireElement } from "./snippet-context";

const CARD_METHOD_ID = "CARD_METHOD_ID";
const saveCard = requireElement("#save-card") as HTMLInputElement;
const { isLoggedIn } = useUser();

// Only a registered customer can save a method. Hide the option from guests.
requireElement("#save-card-option").hidden = !isLoggedIn.value;

const checkout: VaultableCheckoutPayload = {
  get cart() {
    return cartCheckout.cart;
  },
  get salesChannelContext() {
    return cartCheckout.salesChannelContext;
  },
  requestVault: false,
};

const cardFields = await shopwarePayments.cardFields({
  elements: {
    number: requireElement("#card-number"),
    expiry: requireElement("#card-expiry"),
    cvv: requireElement("#card-cvv"),
  },
  checkout,
  onApprove: (result) => onApprove(result, CARD_METHOD_ID),
  onError,
  onBeforeSubmit() {
    // Read when the provider order is created, so the checkbox
    // can change after the fields were set up.
    checkout.requestVault = isLoggedIn.value && saveCard.checked;
  },
});

requireElement("#card-pay").addEventListener("click", () => {
  void cardFields.submit();
});
