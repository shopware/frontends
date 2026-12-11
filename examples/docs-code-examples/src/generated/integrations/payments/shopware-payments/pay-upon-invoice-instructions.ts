import { shopwarePayments } from "./init";

// `orderTransactionId` is the id of the order's latest transaction.
async function loadInvoiceInstructions(orderTransactionId: string) {
  try {
    // null: PayPal has not confirmed the invoice yet, or this customer
    // may not read the details. Offer to check again.
    return await shopwarePayments.payUponInvoiceInstructions(
      orderTransactionId,
    );
  } catch (error) {
    // Rejects when the Store API context has no customer.
    console.error("ShopwarePayments could not load the bank details", error);
    return null;
  }
}

export { loadInvoiceInstructions };
