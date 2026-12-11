export const SHOPWARE_PAYMENTS_SCRIPT_URL =
  "https://headless.shopware-payments.services.shopware.io/headless/v1/shopware-payments.js";

export const SHOPWARE_PAYMENTS_TECHNICAL_NAME_PREFIX =
  "payment_ShopwarePayments_";

export type ShopwarePaymentsSurface =
  | "paypal"
  | "pay_later"
  | "apple_pay"
  | "google_pay"
  | "card";

const CARD_IDENTIFIERS = new Set(["card", "credit_card", "acdc"]);

const RETRYABLE_TRANSACTION_STATES = new Set(["open", "failed", "cancelled"]);

export function isShopwarePaymentsTechnicalName(
  technicalName: string | null | undefined,
): boolean {
  return (
    typeof technicalName === "string" &&
    technicalName.startsWith(SHOPWARE_PAYMENTS_TECHNICAL_NAME_PREFIX)
  );
}

export function shopwarePaymentsSurface(
  technicalName: string | null | undefined,
): ShopwarePaymentsSurface | null {
  if (!isShopwarePaymentsTechnicalName(technicalName) || !technicalName) {
    return null;
  }

  const identifier = technicalName.slice(
    SHOPWARE_PAYMENTS_TECHNICAL_NAME_PREFIX.length,
  );

  switch (identifier) {
    case "paypal":
      return "paypal";
    case "pay_later":
    case "paylater":
      return "pay_later";
    case "apple_pay":
    case "applepay":
      return "apple_pay";
    case "google_pay":
    case "googlepay":
      return "google_pay";
    default:
      return CARD_IDENTIFIERS.has(identifier) ? "card" : null;
  }
}

export function isRetryableShopwarePaymentsTransaction(
  technicalName: string | null | undefined,
): boolean {
  return (
    typeof technicalName === "string" &&
    RETRYABLE_TRANSACTION_STATES.has(technicalName)
  );
}

export function isShopwarePaymentsSetupFailure(error: {
  code?: string;
  step?: string | null;
}): boolean {
  return (
    error.code === "NOT_ELIGIBLE" ||
    error.code === "UNSUPPORTED_CAPABILITY" ||
    error.step === "init" ||
    error.step === "script_load" ||
    error.step === "setup"
  );
}

export function shopwarePaymentsReturnUrls(
  orderId: string,
  formatLink: (path: string) => string,
): { finishUrl: string; errorUrl: string } {
  return {
    finishUrl: new URL(
      formatLink(`/checkout/success/${orderId}`),
      window.location.origin,
    ).href,
    errorUrl: new URL(
      formatLink(`/checkout/success/${orderId}/unpaid`),
      window.location.origin,
    ).href,
  };
}
