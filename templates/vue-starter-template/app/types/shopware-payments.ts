export type ErrorStep =
  | "init"
  | "script_load"
  | "setup"
  | "submit"
  | "approve"
  | null;

export interface ShopwarePaymentsError {
  code: string;
  step: ErrorStep;
  correlationId?: string;
  message: string;
}

export interface InitOptions {
  storefrontUrl: string;
  salesChannelId: string;
  storeApi: {
    accessKey: string;
    contextToken: string;
  };
  currencyCode: string;
  shopId?: string;
}

export interface ApprovalResult {
  providerOrderId: string;
  paymentResult: {
    status: string;
  };
  contextToken?: string;
}

export interface CartCheckout {
  cart: object;
  salesChannelContext: object;
  returnUrl?: string;
}

export interface PlacedOrderCheckout {
  order: object;
  returnUrl?: string;
}

export type CheckoutPayload = CartCheckout | PlacedOrderCheckout;

export interface SurfaceHandlers {
  onClick?: () => boolean | void | Promise<boolean | void>;
  onApprove: (result: ApprovalResult) => void | Promise<void>;
  onCancel?: () => void | Promise<void>;
  onError: (error: ShopwarePaymentsError) => void;
}

export interface HandlePaymentOptions {
  orderId: string;
  providerOrderId: string;
  contextToken?: string;
  finishUrl?: string;
  errorUrl?: string;
}

export interface HandlePaymentResult {
  redirectUrl?: string | null;
}

export interface CardFieldsHandle {
  submit(): Promise<void>;
}

export interface ShopwarePaymentsClient {
  buttons(
    options: SurfaceHandlers & {
      funding: "paypal" | "paylater";
      element: HTMLElement;
      checkout: CheckoutPayload;
    },
  ): Promise<void>;
  applePay(
    options: SurfaceHandlers & {
      element: HTMLElement;
      checkout: CheckoutPayload;
    },
  ): Promise<void>;
  googlePay(
    options: SurfaceHandlers & {
      element: HTMLElement;
      checkout: CheckoutPayload;
    },
  ): Promise<void>;
  cardFields(options: {
    elements: {
      number: HTMLElement;
      expiry: HTMLElement;
      cvv: HTMLElement;
    };
    checkout: CheckoutPayload;
    onApprove: (result: ApprovalResult) => void | Promise<void>;
    onError: (error: ShopwarePaymentsError) => void;
    onCancel?: () => void | Promise<void>;
    onBeforeSubmit?: () => boolean | void | Promise<boolean | void>;
  }): Promise<CardFieldsHandle>;
  handlePayment(options: HandlePaymentOptions): Promise<HandlePaymentResult>;
}

export interface ShopwarePaymentsLibrary {
  VERSION: string;
  init(options: InitOptions): Promise<ShopwarePaymentsClient>;
}

declare global {
  interface Window {
    ShopwarePayments?: ShopwarePaymentsLibrary;
  }
}
