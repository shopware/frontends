/**
 * Where the library failed, and whether the payment element is still usable.
 * `init` / `script_load` / `setup` — hydration stopped; hide or disable the element.
 * `submit` / `approve` / `null` — the element stays mounted; the shopper can start a new session.
 */
export type ErrorStep = "init" | "script_load" | "setup" | "submit" | "approve" | null;
/**
 * Stable identifiers for capabilities that are intentionally unavailable in the headless library.
 * `express-checkout` is available through `express()` now; it stays so that code written for 1.0 still compiles.
 */
export type UnsupportedCapability = "vaulting" | "express-checkout" | "subscription-checkout";
interface ShopwarePaymentsApiErrorResponse {
	code: string;
	detail: string;
	correlationId?: string | null;
}
/** The single public error type. Raw `Error`s and PayPal payloads only ever appear as `cause`. */
export declare class ShopwarePaymentsError extends Error {
	code: string;
	step: ErrorStep;
	correlationId?: string;
	constructor(code: string, step: ErrorStep, message: string, cause?: unknown);
	/**
	 * Wraps an unknown error. An existing `ShopwarePaymentsError` passes through untouched, except
	 * `step` is backfilled when still `null`; `code` is never overwritten.
	 */
	static create(code: string, step: ErrorStep, error?: unknown): ShopwarePaymentsError;
	static fromApiErrorResponse(response: ShopwarePaymentsApiErrorResponse, step: ErrorStep): ShopwarePaymentsError;
	static fromPayPalError(step: ErrorStep, error: unknown, code?: string): ShopwarePaymentsError;
	static scriptLoad(script: string, error?: unknown): ShopwarePaymentsError;
	static notEligible(fundingSource: string): ShopwarePaymentsError;
	static setup(message: string): ShopwarePaymentsError;
	static unsupportedCapability(capability: UnsupportedCapability, step?: ErrorStep): ShopwarePaymentsError;
	static declined(step?: ErrorStep, error?: unknown): ShopwarePaymentsError;
}
declare const PAY_LATER_MESSAGE_LOCATIONS: readonly [
	"product-details",
	"cart",
	"mini-cart",
	"login",
	"footer"
];
export type PayLaterMessageLocation = (typeof PAY_LATER_MESSAGE_LOCATIONS)[number];
export type PayLaterLogoType = "MONOGRAM" | "NONE" | "TEXT" | "WORDMARK";
export type PayLaterLogoPosition = "INLINE" | "LEFT" | "RIGHT" | "TOP";
export type PayLaterTextColor = "BLACK" | "MONOCHROME" | "WHITE";
declare const PAY_LATER_PRESENTATION_MODES: readonly [
	"auto",
	"modal",
	"popup",
	"redirect"
];
export type PayLaterPresentationMode = (typeof PAY_LATER_PRESENTATION_MODES)[number];
export interface MessagesOptions {
	/** A `<paypal-message>` host. It does not need to be upgraded yet — see {@link renderPayPalMessages}. */
	element: HTMLElement;
	location: PayLaterMessageLocation;
	amount: string;
	logoType?: PayLaterLogoType;
	logoPosition?: PayLaterLogoPosition;
	textColor?: PayLaterTextColor;
	presentationMode?: PayLaterPresentationMode;
	pageType?: string;
	shopperSessionId?: string;
	enableAnalytics?: boolean;
}
export interface MessagesHandle {
	update(options: {
		amount: string;
	}): void;
}
interface StoreApiTokenCredentials {
	/** Sales-channel `sw-access-key`. */
	accessKey: string;
	/** Current `sw-context-token` for Store API calls. */
	contextToken: string;
	contextSource?: "token";
}
interface StoreApiSessionCredentials {
	/** Sales-channel `sw-access-key`. */
	accessKey: string;
	/**
	 * The shop resolves the context from the storefront session cookie (`sw-context-source: session`).
	 * Needs Shopware 6.7.16 or newer and a `storefrontUrl` on the page's own origin, since the cookie is
	 * only sent same-origin. An older shop ignores the header and answers on an empty context.
	 */
	contextSource: "session";
	/** The session owns the token and rotates it unseen, so none can be passed. */
	contextToken?: never;
}
export type StoreApiCredentials = StoreApiTokenCredentials | StoreApiSessionCredentials;
export interface InitOptions {
	/** Absolute `http(s)` storefront URL, including any language prefix or subdirectory. */
	storefrontUrl: string;
	/** 32-character hexadecimal Shopware sales-channel ID. Not inferred from the access key. */
	salesChannelId: string;
	/** Store API session. Separate from the SWP app JWT the library fetches itself. */
	storeApi: StoreApiCredentials;
	/**
	 * ISO 4217 currency code of the shopper's active session currency (Store API `context.currency.isoCode`).
	 * Passed to `findEligibleMethods()` — on multi-currency storefronts, eligibility can differ by currency.
	 */
	currencyCode: string;
	/**
	 * Shopware's app shop ID string (`core.app.shopIdV2.id`, else `core.app.shopId.value`). Required here or as
	 * `data-shop-id` on the library script; this option wins when both are set. `init` rejects when neither is present.
	 */
	shopId?: string;
}
declare const EXPRESS_LOCATIONS: readonly [
	"product-details",
	"cart",
	"mini-cart",
	"login",
	"listings"
];
declare const PAY_UPON_INVOICE_PHONE_COUNTRY_CODE = "49";
interface CheckoutCommon {
	/** Absolute `http(s)` return URL when the flow leaves the page. */
	returnUrl?: string;
}
/** Live cart checkout. Pass `cart` and `salesChannelContext`; do not pass `order`. */
export type CartCheckout = CheckoutCommon & {
	cart: Record<string, unknown>;
	salesChannelContext: Record<string, unknown>;
	order?: never;
};
/** Placed-order checkout. Pass `order` only; do not pass `cart` or `salesChannelContext`. */
export type OrderCheckout = CheckoutCommon & {
	order: Record<string, unknown>;
	cart?: never;
	salesChannelContext?: never;
};
/** Either {@link CartCheckout} or {@link OrderCheckout}, never a mix of both. Subscription checkout is unsupported. */
export type CheckoutPayload = CartCheckout | OrderCheckout;
/** Checkout data that can ask Shopware Payments to save a PayPal or card payment method. */
export type VaultableCheckoutPayload = CheckoutPayload & {
	/**
	 * Saves the approved method for the customer's next checkout. Read when the provider order is created,
	 * so a save checkbox may change it after setup, for example in `onClick` or `onBeforeSubmit`.
	 */
	requestVault?: boolean;
};
declare const providerOrderIdBrand: unique symbol;
/** PayPal (or other provider) order ID. Not interchangeable with {@link ShopwareOrderId}. */
export type ProviderOrderId = string & {
	readonly [providerOrderIdBrand]: never;
};
export interface PaymentResult {
	status: string;
}
export interface ApprovalResult {
	/** Provider (PayPal) order ID. Not a Shopware order ID. */
	providerOrderId: ProviderOrderId;
	paymentResult: PaymentResult;
	/** Latest updated `sw-context-token`, including earlier attempts. Apply it to later Store API calls. */
	contextToken?: string;
}
export type OnClickHandler = () => boolean | void | Promise<boolean | void>;
export type OnApproveHandler = (result: ApprovalResult) => void | Promise<void>;
export type OnCancelHandler = () => void | Promise<void>;
export type OnErrorHandler = (error: ShopwarePaymentsError) => void;
/** Mirrors the PayPal SDK's `FieldState`, minus `isFocused` — not part of the validation contract. */
export interface FieldValidationState {
	isValid: boolean;
	isEmpty: boolean;
	isPotentiallyValid: boolean;
}
export interface CardFieldsValidationState {
	number: FieldValidationState;
	expiry: FieldValidationState;
	cvv: FieldValidationState;
	isComplete: boolean;
}
export type OnValidationChangeHandler = (state: CardFieldsValidationState) => void;
/** Return `false` or throw to abort the submission. */
export type OnBeforeSubmitHandler = () => boolean | void | Promise<boolean | void>;
/** PayPal wallet and Pay Later share the button surface. Apple Pay and Google Pay have their own methods. */
export type ButtonFunding = "paypal" | "paylater";
export interface SurfaceHandlers {
	/**
	 * Invoked before the payment session starts. A synchronous `false` or throw aborts immediately.
	 * The session starts without awaiting this hook; resolving `false` skips order creation,
	 * while a rejected promise reaches `onError`.
	 */
	onClick?: OnClickHandler;
	/** Called after provider approval. Complete the Shopware checkout with `providerOrderId`. */
	onApprove: OnApproveHandler;
	onCancel?: OnCancelHandler;
	/** Receives {@link ShopwarePaymentsError} only. Read `step` to decide whether to hide the element. */
	onError: OnErrorHandler;
}
export interface ButtonsOptions extends SurfaceHandlers {
	funding: ButtonFunding;
	/** Merchant-owned host, such as `<paypal-button>` or `<paypal-pay-later-button>`. The library does not create this element. */
	element: HTMLElement;
	/** `requestVault` applies to `funding: 'paypal'` only; Pay Later rejects `requestVault: true` during setup. */
	checkout: VaultableCheckoutPayload;
}
/** Merchant-owned wallet host. Apple Pay uses `<apple-pay-button>`; Google Pay uses `<google-pay-button>`. */
export interface WalletOptions extends SurfaceHandlers {
	element: HTMLElement;
	checkout: CheckoutPayload;
}
export type ExpressLocation = (typeof EXPRESS_LOCATIONS)[number];
/** No `checkout` payload: the provider order is created from the shopper's current Store API cart. */
export interface ExpressOptions extends SurfaceHandlers {
	/**
	 * Merchant-owned host, such as `<paypal-button>`. The library does not create this element. A `<paypal-button>`
	 * without a `type` gets `type="buynow"`; a `type` the merchant set is kept.
	 */
	element: HTMLElement;
	/** Must be enabled in the shop's storefront config; otherwise `express()` resolves `null`. */
	location: ExpressLocation;
}
export interface CardFieldElements {
	number: HTMLElement;
	expiry: HTMLElement;
	cvv: HTMLElement;
}
export interface CardFieldsOptions extends SurfaceHandlers {
	/** Merchant-owned hosts. The library does not create these elements. */
	elements: CardFieldElements;
	checkout: VaultableCheckoutPayload;
	onValidationChange?: OnValidationChangeHandler;
	/** Runs before `create-order`, in addition to the provider's own field validation. */
	onBeforeSubmit?: OnBeforeSubmitHandler;
}
/** No built-in click affordance — the merchant's own submit button calls `submit()`. */
export interface CardFieldsHandle {
	submit(): Promise<void>;
}
/** Merchant-owned hosts. The library appends one input to each; labels and messages stay with the merchant. */
export interface PayUponInvoiceElements {
	birthDate: HTMLElement;
	phoneNumber: HTMLElement;
}
/** `null` counts as no default, so the Store API values can be passed as they are. */
export interface PayUponInvoiceDefaultValues {
	/** `YYYY-MM-DD`, or the Store API customer's `birthday`. */
	birthDate?: string | null;
	/** For example the billing address `phoneNumber`. A leading +49, 0049 or 0 is removed. */
	phoneNumber?: string | null;
}
export interface PayUponInvoiceValidationState {
	birthDate: FieldValidationState;
	phoneNumber: FieldValidationState;
	isComplete: boolean;
}
export type OnPayUponInvoiceValidationChangeHandler = (state: PayUponInvoiceValidationState) => void;
export interface PayUponInvoiceOptions {
	elements: PayUponInvoiceElements;
	defaultValues?: PayUponInvoiceDefaultValues;
	onValidationChange?: OnPayUponInvoiceValidationChangeHandler;
}
/** Pass these to `handlePayment()` as `payUponInvoice`. The keys are the `/store-api/handle-payment` fields Shopware Payments reads. */
export interface PayUponInvoiceRequestData {
	"sp-pui-birth-date": string;
	"sp-pui-phone-country-code": typeof PAY_UPON_INVOICE_PHONE_COUNTRY_CODE;
	"sp-pui-phone-national-number": string;
	"sp-pui-fraudnet-session-id": string;
	"sp-pui-fraudnet-confirmed": boolean;
}
export interface PayUponInvoiceHandle {
	/**
	 * Resolves `null` while a field is invalid. Rejects with `SCRIPT_NOT_LOADED` (`step: 'submit'`) when PayPal
	 * FraudNet has not loaded; calling it again retries the load.
	 */
	submit(): Promise<PayUponInvoiceRequestData | null>;
	/** The shop's customer service text for the invoice (`paypalPUIInstructions`), or `null` when none is set. */
	readonly customerServiceInstructions: string | null;
}
/** Ratepay's bank details for transferring the invoice amount. */
export interface PayUponInvoiceInstructions {
	bankName: string;
	iban: string;
	bic: string;
	accountHolderName: string;
	paymentReference: string;
}
/** Complete Shopware payment processing after the merchant has placed the Shopware order. */
export interface HandlePaymentOptions {
	/** The Shopware order ID returned by the merchant's Store API checkout. */
	orderId: string;
	/**
	 * The PayPal order ID returned by approval, sent as `sp-id`. Required: without `sp-id`, Shopware Payments
	 * charges the customer's saved method if one exists. To pay with a saved method, post `/store-api/handle-payment` directly.
	 */
	providerOrderId: ProviderOrderId;
	/** Latest Store API context token returned by Context Gateway, if it rotated during checkout. */
	contextToken?: string;
	finishUrl?: string;
	errorUrl?: string;
}
/** Pays by invoice through `handlePayment()`. There is no provider order yet: Shopware Payments creates it from these fields. */
export interface HandlePayUponInvoicePaymentOptions extends Pick<HandlePaymentOptions, "orderId" | "contextToken"> {
	/** What the Pay upon Invoice handle's `submit()` resolved. */
	payUponInvoice: PayUponInvoiceRequestData;
	providerOrderId?: never;
	/** Where the shopper lands once PayPal accepts the invoice. Required, as there is no page to return to otherwise. */
	finishUrl: string;
	/** Where the shopper lands, with an `error-code`, when PayPal declines. Required for the same reason. */
	errorUrl: string;
	/** The waiting page's language, such as `en-GB`, sent as `sp-locale`. Defaults to the Store API context language. */
	locale?: string;
}
/** Shopware's Store API response; follow a non-null redirectUrl for payer-action flows such as 3DS. */
export interface HandlePaymentResult {
	redirectUrl?: string | null;
	[key: string]: unknown;
}
export type VaultPaymentMethod = "paypal" | "card";
export interface Vault {
	readonly identifier: string | null;
}
export interface ShopwarePaymentsClient {
	/** Hydrates a PayPal or Pay Later button into the merchant-provided element. Rejects with `step: 'setup'` on invalid options, ineligible funding, or an SDK failure. */
	buttons(options: ButtonsOptions): Promise<void>;
	/** Hydrates an Apple Pay button. Rejects with `step: 'setup'` when the browser, the merchant, or PayPal cannot offer Apple Pay. */
	applePay(options: WalletOptions): Promise<void>;
	/** Hydrates a Google Pay button. Rejects with `step: 'setup'` when the browser, the merchant, or PayPal cannot offer Google Pay. */
	googlePay(options: WalletOptions): Promise<void>;
	/**
	 * Hydrates the PayPal express button; resolves `null` without loading the PayPal SDK when `options.location` is disabled
	 * or the sales channel lacks PayPal. `onApprove` receives the new guest's `contextToken`; adopt it before placing the order.
	 * In session mode the session already follows the guest and `onApprove` receives no token.
	 */
	express(options: ExpressOptions): Promise<void | null>;
	/** Hydrates card fields into the merchant-provided hosts. Rejects with `step: 'setup'` on invalid options, ineligible funding, or an SDK failure. */
	cardFields(options: CardFieldsOptions): Promise<CardFieldsHandle>;
	/** Renders PayPal promotional messaging without creating a payment session or provider order. */
	messages(options: MessagesOptions): Promise<MessagesHandle | null>;
	/**
	 * Returns the customer's saved method as `{ identifier }`, with `identifier: null` when none is saved, or `null` when
	 * vaulting is disabled. Not cached: every call sends a request.
	 * Without a customer on the Store API context it resolves `{ identifier: null }`. A failed lookup resolves the same, so the
	 * payment surface mounts as if nothing were saved, and is logged with `console.warn`. Rejects only for a `method` other than
	 * `'paypal'` or `'card'`.
	 */
	vault(method: VaultPaymentMethod): Promise<Vault | null>;
	/** Removes the customer's saved method. Resolves without a request when vaulting is disabled; rejects without a customer on the Store API context. */
	deleteVault(method: VaultPaymentMethod): Promise<void>;
	/**
	 * Renders the birth date and phone inputs Pay upon Invoice needs and starts PayPal FraudNet. The handle's `submit()`
	 * returns the fields `handlePayment()` takes as `payUponInvoice`; no provider order is created.
	 */
	payUponInvoice(options: PayUponInvoiceOptions): Promise<PayUponInvoiceHandle>;
	/**
	 * Returns the bank details of an invoice payment, or `null` while PayPal has not provided them or when the customer
	 * may not read them. Rejects without a customer on the Store API context; show a notice instead of the details.
	 */
	payUponInvoiceInstructions(orderTransactionId: string): Promise<PayUponInvoiceInstructions | null>;
	/** Sends the approved provider order, or the Pay upon Invoice fields, through Shopware's payment handler for an already placed order. Rejects with `step: 'submit'` on invalid options, before any request. */
	handlePayment(options: HandlePaymentOptions | HandlePayUponInvoicePaymentOptions): Promise<HandlePaymentResult>;
}
export interface ShopwarePaymentsLibrary {
	VERSION: string;
	/** Validates options and returns a client. Invalid options reject with `step: 'init'`. */
	init(options: InitOptions): Promise<ShopwarePaymentsClient>;
	ShopwarePaymentsError: typeof ShopwarePaymentsError;
}
declare global {
	interface Window {
		ShopwarePayments: ShopwarePaymentsLibrary;
	}
}

export {};
