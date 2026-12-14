import { useCheckout, useNotifications, useShopwareContext } from "#imports";

import { shopwarePayments } from "./init";

const { apiClient } = useShopwareContext();
const { createOrder, setPaymentMethod } = useCheckout();
const { pushError } = useNotifications();

const CARD_METHOD_ID = "CARD_METHOD_ID";

// null: vaulting is disabled for the shop.
// identifier null: this customer has no saved card.
const savedCard = await shopwarePayments.vault("card");
const hasSavedCard = Boolean(savedCard?.identifier);

// Show the saved card instead of calling cardFields() when hasSavedCard is true.
async function payWithSavedCard() {
  let order: Awaited<ReturnType<typeof createOrder>>;

  try {
    await setPaymentMethod({ id: CARD_METHOD_ID });
    order = await createOrder();
  } catch (error) {
    console.error("ShopwarePayments could not place the order", error);
    pushError("The order was not placed. Stay on checkout and try again.", {
      persistent: true,
    });
    return;
  }

  const finishUrl = `${window.location.origin}/checkout/success/${order.id}`;
  const errorUrl = `${window.location.origin}/checkout/success/${order.id}/unpaid`;

  // No provider order and no sp-id: Shopware Payments charges the saved card.
  // shopwarePayments.handlePayment() needs a providerOrderId or the
  // Pay upon Invoice fields, so call the Store API.
  try {
    const response = await apiClient.invoke(
      "handlePaymentMethod post /handle-payment",
      {
        body: {
          orderId: order.id,
          finishUrl,
          errorUrl,
        },
      },
    );

    window.location.assign(response.data.redirectUrl || finishUrl);
  } catch (error) {
    // The order is placed but not paid.
    console.error("ShopwarePayments could not handle the payment", error);
    window.location.assign(errorUrl);
  }
}

async function removeSavedCard() {
  await shopwarePayments.deleteVault("card");

  // Lookups are not cached. Ask again to read the new state.
  return shopwarePayments.vault("card");
}

export { hasSavedCard, payWithSavedCard, removeSavedCard };
