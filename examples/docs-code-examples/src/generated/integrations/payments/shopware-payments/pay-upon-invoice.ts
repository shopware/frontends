import { useCheckout, useNotifications, useUser } from "#imports";

import { shopwarePayments } from "./init";
import { requireElement } from "./snippet-context";

const { createOrder, setPaymentMethod } = useCheckout();
const { pushError } = useNotifications();
const { user, userDefaultBillingAddress } = useUser();

const PAY_UPON_INVOICE_METHOD_ID = "PAY_UPON_INVOICE_METHOD_ID";
const payButton = requireElement("#pui-pay") as HTMLButtonElement;

// Select the method first, then render the two inputs.
await setPaymentMethod({ id: PAY_UPON_INVOICE_METHOD_ID });

const payUponInvoice = await shopwarePayments.payUponInvoice({
  elements: {
    birthDate: requireElement("#pui-birth-date"),
    phoneNumber: requireElement("#pui-phone-number"),
  },
  // Values from an earlier checkout. null and undefined count as no default.
  defaultValues: {
    birthDate: user.value?.birthday,
    phoneNumber: userDefaultBillingAddress.value?.phoneNumber,
  },
  onValidationChange(state) {
    payButton.disabled = !state.isComplete;
  },
});

async function payByInvoice() {
  let fields: Awaited<ReturnType<typeof payUponInvoice.submit>>;

  try {
    fields = await payUponInvoice.submit();
  } catch (error) {
    // SCRIPT_NOT_LOADED: the fraud check script is blocked or still loading.
    // The next submit() tries to load it again.
    console.error("ShopwarePayments could not collect the invoice data", error);
    pushError("Pay upon Invoice is not available right now. Try again.");
    return;
  }

  // null: the birth date or the phone number is not valid yet.
  if (!fields) {
    return;
  }

  let order: Awaited<ReturnType<typeof createOrder>>;

  try {
    // Another surface on the page may have selected its own method since.
    await setPaymentMethod({ id: PAY_UPON_INVOICE_METHOD_ID });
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

  try {
    // No providerOrderId: Shopware Payments creates the PayPal order
    // from these fields. finishUrl and errorUrl are required here.
    const response = await shopwarePayments.handlePayment({
      orderId: order.id,
      payUponInvoice: fields,
      finishUrl,
      errorUrl,
    });
    window.location.assign(response.redirectUrl || finishUrl);
  } catch (error) {
    console.error("ShopwarePayments could not handle the payment", error);
    window.location.assign(errorUrl);
  }
}

payButton.addEventListener("click", () => {
  void payByInvoice();
});

export { payUponInvoice };
