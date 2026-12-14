---
head:
  - - meta
    - name: og:title
      content: "Shopware Payments Integration"
  - - meta
    - name: og:description
      content: "Integrate PayPal, PayPal Express, Pay Later, Apple Pay, Google Pay, card fields, saved payment methods, and Pay upon Invoice with the Shopware Payments browser library."
  - - meta
    - name: og:image
      content: "https://frontends-og-image.vercel.app/ShopwarePayments.png"
---

# Shopware Payments

:::tip Advanced Guide - prior knowledge required
In order to follow this guide properly, we recommend that you get familiar with the payment flow and payment API concepts first.

- [Payment Flow in Shopware 6](https://developer.shopware.com/docs/concepts/commerce/checkout-concept/payments)
- [Payment API](https://shopware.stoplight.io/docs/store-api/8218801e50fe5-handling-the-payment)
:::

This guide shows how to integrate Shopware Payments in a headless storefront with the `shopware-payments.js` library. The library renders PayPal, the PayPal express button, Pay Later, Apple Pay, Google Pay, card fields, and the Pay upon Invoice inputs. It can save a PayPal account or a card for the next checkout, and it creates the provider order (the PayPal order). The storefront keeps the cart, the customer, shipping, and the Shopware order.

Read [How the Shopware Payments client works](#how-the-shopwarepayments-client-works) before the [examples](#examples). The examples call the same methods with Shopware Frontends composables such as `useCart()` and `useCheckout()`.

The [PayPal integration](./paypal.html) covers the separate SwagPayPal extension. Shopware Payments uses the browser library on this page.

## Prerequisites

Install Shopware Payments and enable the payment methods for the sales channel. The page needs the shopper's current Store API session: the sales channel id, the Store API access key, the context token, and the active currency.

## Load the library

Load the library with a `<script>` tag from the production host `headless.shopware-payments.services.shopware.io`. The library is loaded with a `<script>` tag rather than an npm package so that payment compliance updates, security patches, and provider integrations can be delivered without redeploying the storefront.

Pin the major with `/headless/v1/`. That alias is updated with each compatible release, so the page receives fixes without a breaking change. This guide is written for **1.2.0**. That release adds the [express button](#express-checkout), [vaulting](#vaulting), [Pay upon Invoice](#pay-upon-invoice), and published [types](#types) to PayPal, Pay Later, Apple Pay, Google Pay, card fields, and `handlePayment`. [Session mode](#session-mode) is available from 1.1.0.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/load-the-library.html" code lang="html" no-name -->

```html
<script
  src="https://headless.shopware-payments.services.shopware.io/headless/v1/shopware-payments.js"
  crossorigin="anonymous"
></script>
```

<!-- /automd -->

`window.ShopwarePayments` is the only global, with `VERSION`, `init`, and `ShopwarePaymentsError`.

### Types

From 1.2.0, each version publishes its TypeScript declarations as `shopware-payments.d.ts` next to the bundle. The file declares `window.ShopwarePayments` and exports the option and result types. It has no imports, so it can be added to a project as it is. Download the file for the version the page loads:

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/types-download.sh" code lang="bash" no-name -->

```bash
curl -o shopware-payments.d.ts https://headless.shopware-payments.services.shopware.io/headless/v1/shopware-payments.d.ts
```

<!-- /automd -->

The script stays a classic script without exports, so reference the exported names with `import type`:

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/types-reference.ts" code lang="ts" no-name -->

```ts
// shopware-payments.d.ts is the file downloaded from the library host.
// It declares window.ShopwarePayments and exports the option and result types.
import type {
  ApprovalResult,
  ShopwarePaymentsClient,
  ShopwarePaymentsError,
} from "./shopware-payments";
```

<!-- /automd -->

`import type` is required. The file exports `ShopwarePaymentsError` as a class, but no module stands behind it, so `import { ShopwarePaymentsError }` passes the typecheck and then fails the build. For an `instanceof` check, use `window.ShopwarePayments.ShopwarePaymentsError`.

The downloaded file does not follow the `/headless/v1/` alias. Download it again when a new version adds an option you want to use.

The examples on this page import from that file. `./snippet-context` only holds the `requireElement` helper ([snippet-context.ts](https://github.com/shopware/frontends/blob/main/examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/snippet-context.ts)).

## Versioning

- Dependabot and Renovate do not update a `<script>` tag, so the version in the URL changes only when you edit it.
- Releases within a major stay backward compatible. Breaking changes ship only in a new major, and older versions keep being served.
- Moving to the next major means changing the URL, for example from `/headless/v1/` to `/headless/v2/`.

## Initialize

:::tip Client only
The Shopware Payments library and all its methods should only be invoked on client side rendered pages. The init snippet reads `window` at module level, so import it from client-only code. In `vue-starter-template`, the product page and the footer are server-rendered, and those pages host the `product-details` and `footer` message locations.
:::

Call `window.ShopwarePayments.init()` after the script loads. Pass the shopper's current Store API session. The client keeps the context token, currency, and sales channel from that call. Call `init()` again, and render into new elements, when the token, currency, or sales channel changes.

| Option                   | Value                                                                                                                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storefrontUrl`          | Absolute Shopware base URL, including a language prefix or subdirectory. It must not end in `/store-api`: the library appends that path itself, so remove it from a Store API endpoint. |
| `salesChannelId`         | 32-character hexadecimal id of the same sales channel as the access key                                                                                                                 |
| `storeApi.accessKey`     | Sales channel Store API access key                                                                                                                                                      |
| `storeApi.contextToken`  | Shopper's current `sw-context-token`. Required unless `storeApi.contextSource` is `"session"`.                                                                                          |
| `storeApi.contextSource` | Optional. `"token"` is the default and sends `storeApi.contextToken`. `"session"` is for a page on the Shopware storefront session. See [Session mode](#session-mode).                  |
| `currencyCode`           | Active currency ISO code, such as `EUR`                                                                                                                                                 |
| `shopId`                 | The app shop id. Required here or as `data-shop-id` on the script. See [Shop id](#shop-id).                                                                                             |

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/init-inputs.ts" code lang="ts" no-name -->

```ts
import type { ShopwarePaymentsClient } from "./shopware-payments";

// These values are the shopper's current Store API session.
// Call init() again when the token, currency, or sales channel changes,
// and render into new elements.
const shopwarePayments: ShopwarePaymentsClient =
  await window.ShopwarePayments.init({
    // Shopware base URL, including a language prefix or subdirectory.
    // It must not end in /store-api: the library appends that path itself.
    storefrontUrl: "https://shop.example/en",
    salesChannelId: "SALES_CHANNEL_ID",
    storeApi: {
      accessKey: "SWSC_ACCESS_KEY",
      contextToken: "CONTEXT_TOKEN",
    },
    currencyCode: "EUR",
    // Required here, or as data-shop-id on the library script.
    shopId: "YOUR_SHOP_ID",
  });

export { shopwarePayments };
```

<!-- /automd -->

A resolved `init()` promise means the client can render payment UI. It has not placed a Shopware order. Login and guest registration replace the context token. A client created before that change, such as one that rendered a footer message, keeps the earlier token and creates the PayPal order on that context, which is empty afterwards. Catch the rejection and keep the payment UI hidden. Invalid options reject with `step: "init"`. The codes and the steps that leave the UI mounted are listed under [Errors](#errors).

### Shop id

`init()` needs the app shop id. Pass it as `shopId`, as the snippets above do, or set it on the script as `data-shop-id`. The option wins when both are set. With neither, `init()` rejects with `step: "init"`.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/shop-id.html" code lang="html" no-name -->

```html
<script
  src="https://headless.shopware-payments.services.shopware.io/headless/v1/shopware-payments.js"
  data-shop-id="YOUR_SHOP_ID"
  crossorigin="anonymous"
></script>
```

<!-- /automd -->

The value is this shop's app shop id. Read it on the Shopware server with `bin/console system:config:get core.app.shopIdV2` and copy the `id` value. Shops that still store the previous key return it from `bin/console system:config:get core.app.shopId`. Copy `value` from that output.

### Session mode

A Shopware Frontends app holds the context token itself, so it passes `storeApi.contextToken` as shown above. Session mode is for a page that runs on the Shopware storefront session instead. There the shop resolves the context from the session cookie, and it replaces the token on login and guest registration without the page seeing it. Such a page passes `contextSource: "session"` and no `contextToken`.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/init-session.ts" code lang="ts" no-name -->

```ts
import type { ShopwarePaymentsClient } from "./shopware-payments";

// For a page that runs on the Shopware storefront session.
// The shop reads the context from the session cookie, so no token is passed.
const shopwarePayments: ShopwarePaymentsClient =
  await window.ShopwarePayments.init({
    // Has to be on the page's own origin. The cookie is sent nowhere else.
    storefrontUrl: window.location.origin,
    salesChannelId: "SALES_CHANNEL_ID",
    storeApi: {
      accessKey: "SWSC_ACCESS_KEY",
      contextSource: "session",
    },
    currencyCode: "EUR",
    // Required here, or as data-shop-id on the library script.
    shopId: "YOUR_SHOP_ID",
  });

export { shopwarePayments };
```

<!-- /automd -->

- Shopware 6.7.16 is the minimum. An older shop ignores the `sw-context-source: session` header and answers on an empty context, without an error.
- `storefrontUrl` must be on the page's own origin, because the browser sends the session cookie nowhere else. `init()` rejects another origin with `step: "init"`. It rejects a `contextToken` passed together with `contextSource: "session"` the same way.
- `storeApi.accessKey` must belong to the storefront the page runs on. The shop finds the session's token by that sales channel.
- `onApprove` carries no `contextToken`, and a `contextToken` passed to `handlePayment()` is ignored.
- A session the shop cannot resume fails the request with `FRAMEWORK__ROUTING_SESSION_CONTEXT_NOT_RESOLVABLE`.

## Provider scripts

`buttons()`, `express()`, `applePay()`, `googlePay()`, `cardFields()`, and `messages()` load the PayPal Web SDK for the components that call needs. `applePay()` also loads the Apple Pay script, and `googlePay()` loads the Google Pay script. `payUponInvoice()` loads PayPal's fraud check script, FraudNet, and no PayPal SDK.

An Apple Pay or Google Pay `<script>` tag that is already on the page is reused. Safari still needs the Apple Pay script, because that script defines `<apple-pay-button>`. The library inserts the PayPal script itself when a surface is set up. A [preload](#preload-the-paypal-sdk) can start that download earlier.

## How the Shopware Payments client works {#how-the-shopwarepayments-client-works}

`init()` returns a client. Calling a render method paints the payment control and, on approval, creates a provider order. The Shopware order stays in the page's hands.

### Payment buttons and storefront logic

The wallet button and the Shopware checkout are separate.

The library renders the control into an element the page already owns, and it binds the handlers you pass in the same call. Button color and shape come from the Shopware Payments storefront configuration, for `buttons()` and `express()` alike. The same saved shape is applied to Apple Pay and Google Pay. The page does not pass those styles.

The page owns the Shopware work. `buttons()`, `applePay()`, `googlePay()`, and `cardFields()` leave the session's payment method unchanged. The context holds one method, so `onApprove` calls `setPaymentMethod()` with that surface's Store API payment method id immediately before `createOrder()`. When the Shopware order already exists, its transaction has to use the same method.

`onClick` is the gate for a wallet or express button. Return `false` synchronously, or throw, and the wallet session stays closed. The library starts the session without waiting for an `onClick` promise. A promise that resolves `false` skips order creation. A rejected `onClick` promise is passed to `onError`.

Card fields have no wallet click. The page's own pay button calls `submit()`. `onBeforeSubmit` runs first.

### Methods

| Method                         | What to pass                                                                                          | What it returns                                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `buttons()`                    | `funding: "paypal"` or `"paylater"`, a host element, `checkout`, `onApprove`, `onError`               | A promise that resolves when the button is ready                                                     |
| `applePay()`                   | An `<apple-pay-button>`, `checkout`, `onApprove`, `onError`                                           | A promise that resolves when the button is ready                                                     |
| `googlePay()`                  | A `<google-pay-button>`, `checkout`, `onApprove`, `onError`                                           | A promise that resolves when the button is ready                                                     |
| `express()`                    | A host element, a `location`, `onApprove`, `onError`. No `checkout`.                                  | A promise that resolves when the button is ready, or `null` when express is not offered there        |
| `cardFields()`                 | Hosts for number, expiry, and CVV, plus `checkout`, `onApprove`, `onError`                            | `{ submit() }`                                                                                       |
| `messages()`                   | A `<paypal-message>`, a location, and a decimal string `amount`                                       | `{ update({ amount }) }`, or `null` when disabled                                                    |
| `vault()`                      | `"paypal"` or `"card"`                                                                                | `{ identifier }`, with `identifier: null` when nothing is saved, or `null` when vaulting is disabled |
| `deleteVault()`                | `"paypal"` or `"card"`                                                                                | A promise that resolves when the saved method is removed                                             |
| `payUponInvoice()`             | Hosts for the birth date and the phone number, optional `defaultValues` and `onValidationChange`      | `{ submit(), customerServiceInstructions }`                                                          |
| `payUponInvoiceInstructions()` | The order transaction id                                                                              | The bank details of the invoice, or `null` when there are none to show                               |
| `handlePayment()`              | Shopware `orderId` and `providerOrderId`, or `orderId`, `payUponInvoice`, `finishUrl`, and `errorUrl` | `{ redirectUrl }`                                                                                    |

`funding` on `buttons()` stays `paypal` or `paylater`. Apple Pay and Google Pay have their own methods. Each host element can be hydrated once. After a failed setup the element can be tried again. After a successful setup, replacing the UI means using new elements.

Bancontact, EPS, BLIK, iDEAL, Przelewy24, and Klarna are Shopware redirect payments. They do not use this client. Select the method, place the Shopware order, and POST `/store-api/handle-payment` directly without `sp-id`, then follow `redirectUrl`. `handlePayment()` needs a `providerOrderId` or the Pay upon Invoice fields, so this call stays on the Store API.

### Callbacks

| Callback             | When it runs                                                                                                                                                                                                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onClick`            | Wallet and express buttons, before the provider session starts. A synchronous `false` or a throw leaves the session closed.                                                                                                                                                                                    |
| `onBeforeSubmit`     | Card fields, from `submit()`, before the provider order is created. Returning `false`, throwing, or leaving the fields incomplete stops submission and does not call `onError`.                                                                                                                                |
| `onValidationChange` | Card fields, when number, expiry, or CVV validity changes, and Pay upon Invoice, when birth date or phone number validity changes. Each field reports `isValid`, `isEmpty`, and `isPotentiallyValid`. `isComplete` covers all fields of that surface.                                                          |
| `onApprove`          | After the shopper approves the provider order. The result carries `providerOrderId` (the PayPal order id), `paymentResult`, and `contextToken` when the Store API session changed. In [session mode](#session-mode) there is never a `contextToken`. The Shopware order is still unplaced for a cart checkout. |
| `onCancel`           | The shopper closes the session without approving.                                                                                                                                                                                                                                                              |
| `onError`            | A failure inside a session that already started. Failures while `init()` or a render method is still setting up reject that promise instead. See [Errors](#errors).                                                                                                                                            |

`messages()` has no payment callbacks. The call only renders the promotional amount, and `update({ amount })` refreshes it. Locations are `product-details`, `cart`, `mini-cart`, `login`, and `footer`.

Inside `onApprove`, copy a returned `contextToken` onto the Store API client before placing the order. For a cart, select the payment method for the approved surface, call `createOrder()`, then `handlePayment()`. For an order the page already has, call `handlePayment()` with that order's id. Follow `redirectUrl` when the provider needs another payer action, such as 3-D Secure. With no `redirectUrl`, open the success page and read the transaction state there. A missing redirect is not a paid transaction: a pending capture can come back as `in_progress`.

`handlePayment()` posts the Shopware order id and sends the provider id as `sp-id`. After that call the transaction is not `open`. For [Pay upon Invoice](#pay-upon-invoice) it sends the invoice fields instead of `sp-id`.

### Checkout payload

Every payment surface takes a `checkout` object. Pass the cart and the sales channel context, or pass an existing Shopware order. Pass one of those two shapes. Include the nested prices, line items, deliveries, and customer data the Store API already returned.

The library keeps the object from setup and reads `cart` and `salesChannelContext` again on each click, so those two fields can be getters. The wallet total comes from `cart.price.totalPrice`. An optional `returnUrl` is an absolute `http` or `https` URL.

The library uses this payload to create the provider order. For a cart, the page still places the Shopware order after approval. For an order that already exists, pass its id to `handlePayment()` and leave the cart unchanged.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/checkout-inputs.ts" code lang="ts" no-name -->

```ts
import type { CartCheckout, OrderCheckout } from "./shopware-payments";

// The library keeps this object and reads both getters again on each click.
// `cart` is the Store API cart (prices, line items, deliveries).
// `salesChannelContext` is the Store API context (currency, customer, sales channel).
function cartCheckout(
  cart: Record<string, unknown>,
  salesChannelContext: Record<string, unknown>,
): CartCheckout {
  return {
    get cart() {
      return cart;
    },
    get salesChannelContext() {
      return salesChannelContext;
    },
  };
}

// `order` is the Store API order. Pass this shape instead of the cart.
function placedOrderCheckout(order: Record<string, unknown>): OrderCheckout {
  return { order };
}

export { cartCheckout, placedOrderCheckout };
```

<!-- /automd -->

`buttons()` with `funding: "paypal"` and `cardFields()` also read `checkout.requestVault`. Set it to `true` to save the approved method for the customer's next checkout. See [Vaulting](#vaulting). `express()` takes no `checkout`, because its provider order is created from the shopper's Store API cart.

A placed order needs `currency.isoCode`, `billingAddress.country.iso`, `deliveries[].shippingOrderAddress.country.iso`, `lineItems`, `transactions`, and `orderCustomer`. Wallet and card setup reject subscription data with `UNSUPPORTED_CAPABILITY`.

## Errors

Catch rejections from `init()` and from `buttons()`, `express()`, `applePay()`, `googlePay()`, `cardFields()`, `payUponInvoice()`, and `messages()`. Failures inside a payment session are passed to `onError` as a `ShopwarePaymentsError` with `code`, `step`, and an optional `correlationId`.

`NOT_ELIGIBLE` means the browser, the merchant account, or PayPal cannot offer that method. `UNSUPPORTED_CAPABILITY` means the checkout holds subscription data, or it set `requestVault: true` on Pay Later, Apple Pay, or Google Pay. `SCRIPT_NOT_LOADED` comes from the Pay upon Invoice `submit()` when FraudNet has not loaded. Calling `submit()` again retries the load. `code` can also be a backend code, such as `CONVERTER__ZERO_PRICED` for a cart without a chargeable total. Branch on `code`, not on `message`.

`init`, `script_load`, and `setup` mean the element was not hydrated: keep that method hidden. `submit`, `approve`, and a `null` step leave the element mounted. A resolved `submit()` promise is not itself a paid order.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/on-error.ts" code lang="ts" no-name -->

```ts
import type { ShopwarePaymentsError } from "./shopware-payments";

function onError(error: ShopwarePaymentsError) {
  const setupFailed =
    error.code === "NOT_ELIGIBLE" ||
    error.code === "UNSUPPORTED_CAPABILITY" ||
    error.step === "init" ||
    error.step === "script_load" ||
    error.step === "setup";

  if (setupFailed) {
    console.error(
      "ShopwarePayments setup failed",
      error.code,
      error.correlationId,
    );
    return;
  }

  console.error(
    "ShopwarePayments could not finish the payment session",
    error.code,
    error.step,
    error.correlationId,
  );
}

export { onError };
```

<!-- /automd -->

## Optimizations

### Preload the PayPal SDK

The PayPal script is requested when the first payment surface is set up. A preload starts that download with the page:

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/preload-paypal.html" code lang="html" no-name -->

```html
<link rel="preload" href="https://www.paypal.com/web-sdk/v6/core" as="script" />
```

<!-- /automd -->

Sandbox shops preload `https://www.sandbox.paypal.com/web-sdk/v6/core` instead. The same pattern applies to the scripts `applePay()` and `googlePay()` load: `https://applepay.cdn-apple.com/jsapi/1.latest/apple-pay-sdk.js` and `https://pay.google.com/gp/p/js/pay.js`.

## Examples

The snippets below wire the client to Shopware Frontends. They pass the same inputs as the sections above.

### Initialize from the session

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/init.ts" code lang="ts" no-name -->

```ts
import { useRuntimeConfig, useSessionContext } from "#imports";

import type { ShopwarePaymentsClient } from "./shopware-payments";

const runtimeConfig = useRuntimeConfig();
const { currency, sessionContext } = useSessionContext();

const endpoint = runtimeConfig.public.shopware?.endpoint;
const accessKey = runtimeConfig.public.shopware?.accessToken;
const context = sessionContext.value;
const salesChannelId = context?.salesChannel?.id;
const contextToken = context?.token;
const currencyCode = currency.value?.isoCode;

if (
  !endpoint ||
  !accessKey ||
  !salesChannelId ||
  !contextToken ||
  !currencyCode
) {
  throw new Error("Shopware session is not ready for ShopwarePayments");
}

// The Nuxt endpoint ends in /store-api. storefrontUrl is the Shopware base URL:
// the library appends /store-api itself, so remove it here.
const storefrontUrl = endpoint.replace(/\/store-api\/?$/, "");

// This client keeps the token, currency, and sales channel below.
// Call init() again when one of them changes, and render into new elements.
const shopwarePayments: ShopwarePaymentsClient =
  await window.ShopwarePayments.init({
    storefrontUrl,
    salesChannelId,
    storeApi: {
      accessKey,
      contextToken,
    },
    currencyCode,
    shopId: "YOUR_SHOP_ID",
  });

export { shopwarePayments };
```

<!-- /automd -->

### Cart checkout

On a fresh `/checkout` load, `vue-starter-template` starts `refreshCart()` in `app.vue`'s `onMounted`, so `cart.value` can still be empty. The snippet loads the cart when it is missing. The getters read the composables again on each click, so a cart or shipping change after render is what the next click sends.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/checkout.ts" code lang="ts" no-name -->

```ts
import { useCart, useSessionContext } from "#imports";

import type { CartCheckout, OrderCheckout } from "./shopware-payments";

const { cart, refreshCart } = useCart();
const { sessionContext } = useSessionContext();

const currentCart = cart.value ?? (await refreshCart());
const context = sessionContext.value;

if (!currentCart || !context) {
  throw new Error("Cart and session are required before rendering payment UI");
}

const cartCheckout: CartCheckout = {
  // The library keeps this object and reads these fields again on each click.
  get cart() {
    return cart.value ?? currentCart;
  },
  get salesChannelContext() {
    return sessionContext.value ?? context;
  },
};

function placedOrderCheckout(order: Record<string, unknown>): OrderCheckout {
  return { order };
}

export { cartCheckout, placedOrderCheckout };
```

<!-- /automd -->

### Approve a cart payment

`onApprove` runs after the shopper approves the provider order for a cart that has not been ordered yet. The Shopware order id comes from `createOrder()`.

In the Nuxt module, assigning `apiClient.defaultHeaders["sw-context-token"]` stores the cookie as well. `/checkout/success/<id>/paid` is static and always says the order is paid, so do not use it as `finishUrl`. `vue-starter-template` loads the order on `/checkout/success/<id>` and shows the order state. When `handlePayment()` throws, open `/checkout/success/<id>/unpaid`.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/shared-approval.ts" code lang="ts" no-name -->

```ts
import {
  useCart,
  useCheckout,
  useNotifications,
  useSessionContext,
  useShopwareContext,
} from "#imports";

import { shopwarePayments } from "./init";
import type { ApprovalResult } from "./shopware-payments";

const { apiClient } = useShopwareContext();
const { refreshSessionContext } = useSessionContext();
const { createOrder, setPaymentMethod } = useCheckout();
const { refreshCart } = useCart();
const { pushError } = useNotifications();

async function onApprove(result: ApprovalResult, paymentMethodId: string) {
  let orderId: string;

  try {
    if (result.contextToken) {
      apiClient.defaultHeaders["sw-context-token"] = result.contextToken;
      await refreshSessionContext();
    }

    // The session holds one method. Select the one for the surface
    // the shopper approved before the order is placed.
    await setPaymentMethod({ id: paymentMethodId });
    const order = await createOrder();
    orderId = order.id;
  } catch (error) {
    console.error("ShopwarePayments could not place the order", error);
    pushError("The order was not placed. Stay on checkout and try again.", {
      persistent: true,
    });
    return;
  }

  try {
    await refreshCart();
  } catch (error) {
    console.error("ShopwarePayments could not refresh the cart", error);
  }

  const finishUrl = `${window.location.origin}/checkout/success/${orderId}`;
  const errorUrl = `${window.location.origin}/checkout/success/${orderId}/unpaid`;

  try {
    const response = await shopwarePayments.handlePayment({
      orderId,
      providerOrderId: result.providerOrderId,
      contextToken: result.contextToken,
      finishUrl,
      errorUrl,
    });
    window.location.assign(response.redirectUrl || finishUrl);
  } catch (error) {
    console.error("ShopwarePayments could not handle the payment", error);
    window.location.assign(errorUrl);
  }
}

export { onApprove };
```

<!-- /automd -->

In `vue-starter-template`, the success page calls Store API `handle-payment` on load. That endpoint only pays a transaction that is still `open`, so the second call does nothing. The first `try` covers the context-token update, `setPaymentMethod()`, and `createOrder()`. When that `try` throws, no Shopware order exists. `pushError()` from `useNotifications()` shows the message on checkout, with `{ persistent: true }` so it stays on screen, and `onApprove` returns without leaving the page. The shopper can correct the cart or the address and approve again. `vue-starter-template` renders those notifications on the checkout page. `refreshCart()` runs only after `createOrder()` resolves. When the cart refresh throws, the error is logged and `handlePayment()` still runs, because the order already exists. The second `try` catches a thrown `handlePayment()` error and opens `/checkout/success/<id>/unpaid`. Neither step is retried automatically. A lost `handlePayment()` response can mean the server finished the call, so check the order before offering another attempt.

### Pay an existing order

`placedOrderCheckout` wraps a Shopware order the page already has, such as a payment started again from the customer account. The default order tree in `useOrderDetails()` loads line items, transactions, and deliveries, but not `currency` or any address country. `loadPlacedOrder` names `currency`, `orderCustomer`, `billingAddress.country`, and `deliveries.shippingOrderAddress.country`. `addresses.country` fills the address list the detail page reads, so it does not satisfy the billing check. That repeated payment is usually a failed or cancelled transaction. Store API `handle-payment` only pays a transaction that is still `open`. Any other state returns no `redirectUrl` and never calls Shopware Payments, so the shopper lands on `finishUrl` and the approval is not captured. `onApprovePlacedOrder` calls `orderSetPayment post /order/payment` with the Shopware Payments method id before `handlePayment()`. Core reopens the last transaction when the method and amount still match, and otherwise adds a new open transaction. The method has to allow payment after the order. The same handler fits the other payment surfaces.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/placed-order-approval.ts" code lang="ts" no-name -->

```ts
import { useShopwareContext } from "#imports";
import type { Schemas } from "#shopware";

import { placedOrderCheckout } from "./checkout";
import { shopwarePayments } from "./init";
import { onError } from "./on-error";
import type { ApprovalResult } from "./shopware-payments";
import { requireElement } from "./snippet-context";

const { apiClient } = useShopwareContext();

// Store API id of the ShopwarePayments method for this surface.
const paymentMethodId = "SHOPWARE_PAYMENTS_METHOD_ID";

async function onApprovePlacedOrder(orderId: string, result: ApprovalResult) {
  const finishUrl = `${window.location.origin}/checkout/success/${orderId}`;
  const errorUrl = `${window.location.origin}/checkout/success/${orderId}/unpaid`;

  try {
    // A failed or cancelled transaction is not open. handle-payment only pays
    // an open one, so reopen this transaction or replace it before capture.
    await apiClient.invoke("orderSetPayment post /order/payment", {
      body: {
        orderId,
        paymentMethodId,
      },
    });

    const response = await shopwarePayments.handlePayment({
      orderId,
      providerOrderId: result.providerOrderId,
      contextToken: result.contextToken,
      finishUrl,
      errorUrl,
    });
    window.location.assign(response.redirectUrl || finishUrl);
  } catch (error) {
    console.error("ShopwarePayments could not handle the payment", error);
    window.location.assign(errorUrl);
  }
}

async function payExistingOrder(order: Schemas["Order"]) {
  const element = requireElement("paypal-button");

  await shopwarePayments.buttons({
    funding: "paypal",
    element,
    checkout: placedOrderCheckout(order),
    onApprove: (result) => onApprovePlacedOrder(order.id, result),
    onError,
  });
}

// Reads the order with the associations the create-order validation needs.
// The default detail tree has no currency and no address countries, so they
// are named here. billingAddress.country must be named on its own:
// addresses.country only fills the address list, not order.billingAddress.
async function loadPlacedOrder(orderId: string): Promise<Schemas["Order"]> {
  const response = await apiClient.invoke("readOrder post /order", {
    body: {
      ids: [orderId],
      associations: {
        currency: {},
        orderCustomer: {},
        lineItems: {},
        transactions: {},
        billingAddress: {
          associations: {
            country: {},
          },
        },
        deliveries: {
          associations: {
            shippingOrderAddress: {
              associations: {
                country: {},
              },
            },
          },
        },
      },
    },
  });

  const order = response.data.orders?.elements?.[0];

  if (!order) {
    throw new Error(`Order ${orderId} was not found`);
  }

  return order;
}

export { loadPlacedOrder, onApprovePlacedOrder, payExistingOrder };
```

<!-- /automd -->

### PayPal

Render a merchant-owned `<paypal-button>`.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/paypal-button.ts" code lang="ts" no-name -->

```ts
import { cartCheckout } from "./checkout";
import { shopwarePayments } from "./init";
import { onError } from "./on-error";
import { onApprove } from "./shared-approval";
import { requireElement } from "./snippet-context";

const element = requireElement("paypal-button");
const PAYPAL_METHOD_ID = "PAYPAL_METHOD_ID";

await shopwarePayments.buttons({
  funding: "paypal",
  element,
  checkout: cartCheckout,
  onApprove: (result) => onApprove(result, PAYPAL_METHOD_ID),
  onError,
});
```

<!-- /automd -->

### Pay Later

Use the same `buttons()` call with `funding: "paylater"` and a `<paypal-pay-later-button>` host. Approval and `handlePayment()` stay the same.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/pay-later-button.ts" code lang="ts" no-name -->

```ts
import { cartCheckout } from "./checkout";
import { shopwarePayments } from "./init";
import { onError } from "./on-error";
import { onApprove } from "./shared-approval";
import { requireElement } from "./snippet-context";

const element = requireElement("paypal-pay-later-button");
const PAY_LATER_METHOD_ID = "PAY_LATER_METHOD_ID";

await shopwarePayments.buttons({
  funding: "paylater",
  element,
  checkout: cartCheckout,
  onApprove: (result) => onApprove(result, PAY_LATER_METHOD_ID),
  onError,
});
```

<!-- /automd -->

#### Pay Later messages

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/pay-later-message.ts" code lang="ts" no-name -->

```ts
import { shopwarePayments } from "./init";
import { requireElement } from "./snippet-context";

const element = requireElement("paypal-message");

const messages = await shopwarePayments.messages({
  element,
  location: "product-details",
  amount: "29.99",
});

messages?.update({ amount: "49.99" });
```

<!-- /automd -->

### Apple Pay

Add an `<apple-pay-button>` on the page. Setup rejects with `NOT_ELIGIBLE` when the browser has no `ApplePaySession` version 4. Register the storefront host under **Settings → Apple Pay**, download the association file from that screen, and serve it at `/.well-known/apple-developer-merchantid-domain-association` on that host. A headless app on its own domain needs its own registration. The Shopware storefront domain does not cover it.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/apple-pay.html" code lang="html" no-name -->

```html
<apple-pay-button></apple-pay-button>
```

<!-- /automd -->

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/apple-pay.ts" code lang="ts" no-name -->

```ts
import { cartCheckout } from "./checkout";
import { shopwarePayments } from "./init";
import { onError } from "./on-error";
import { onApprove } from "./shared-approval";
import { requireElement } from "./snippet-context";

const element = requireElement("apple-pay-button");
const APPLE_PAY_METHOD_ID = "APPLE_PAY_METHOD_ID";

await shopwarePayments.applePay({
  element,
  checkout: cartCheckout,
  onApprove: (result) => onApprove(result, APPLE_PAY_METHOD_ID),
  onError,
});
```

<!-- /automd -->

### Google Pay

Add a `<google-pay-button>`. Any other element fails setup before the Google Pay script loads. The element can sit in the page before `init()`. Setup rejects with `NOT_ELIGIBLE` when the button is not ready to pay.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/google-pay.html" code lang="html" no-name -->

```html
<google-pay-button></google-pay-button>
```

<!-- /automd -->

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/google-pay.ts" code lang="ts" no-name -->

```ts
import { cartCheckout } from "./checkout";
import { shopwarePayments } from "./init";
import { onError } from "./on-error";
import { onApprove } from "./shared-approval";
import { requireElement } from "./snippet-context";

const element = requireElement("google-pay-button");
const GOOGLE_PAY_METHOD_ID = "GOOGLE_PAY_METHOD_ID";

await shopwarePayments.googlePay({
  element,
  checkout: cartCheckout,
  onApprove: (result) => onApprove(result, GOOGLE_PAY_METHOD_ID),
  onError,
});
```

<!-- /automd -->

### Card fields

Provide three empty containers. Call `submit()` from your own pay button.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/card-fields.html" code lang="html" no-name -->

```html
<div id="card-number"></div>
<div id="card-expiry"></div>
<div id="card-cvv"></div>
<button type="button" id="card-pay">Pay</button>
```

<!-- /automd -->

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/card-fields.ts" code lang="ts" no-name -->

```ts
import { cartCheckout } from "./checkout";
import { shopwarePayments } from "./init";
import { onError } from "./on-error";
import { onApprove } from "./shared-approval";

function field(id: string): HTMLElement {
  const element = document.getElementById(id);

  if (!(element instanceof HTMLElement)) {
    throw new Error(`Add #${id} before rendering card fields`);
  }

  return element;
}

const CARD_METHOD_ID = "CARD_METHOD_ID";

const cardFields = await shopwarePayments.cardFields({
  elements: {
    number: field("card-number"),
    expiry: field("card-expiry"),
    cvv: field("card-cvv"),
  },
  checkout: cartCheckout,
  onApprove: (result) => onApprove(result, CARD_METHOD_ID),
  onError,
  onBeforeSubmit() {
    return true;
  },
});

document.getElementById("card-pay")?.addEventListener("click", () => {
  void cardFields.submit();
});
```

<!-- /automd -->

### Express checkout

`express()` adds the PayPal express button to a product, cart, mini-cart, login, or listing page. The `location` values are `product-details`, `cart`, `mini-cart`, `login`, and `listings`. The call resolves `null`, without loading the PayPal SDK, unless the shop enables express for that location and the sales channel offers PayPal. A `<paypal-button>` without a `type` attribute gets `type="buynow"`.

The provider order is created from the shopper's Store API cart, so the call takes no `checkout`. On a product or listing page, add the product to the cart in `onClick`. Creating the order needs Shopware 6.7.4.0 or later. On an older shop the button renders, and every click reaches `onError` with `step: "submit"`.

PayPal's last button reads "Review Order", because the shopper places the order in your checkout. After the approval, the shop registers the PayPal buyer as a new guest with PayPal selected. `onApprove` then receives `providerOrderId` and the guest's `contextToken`. In [session mode](#session-mode) the session follows the guest itself and no token arrives.

Nothing is ordered or paid at that point. Adopt the token, keep the approval, and send the shopper to checkout, where they see the shipping costs and the final total. When they click the buy button, pass the kept approval to the shared `onApprove` handler from [Approve a cart payment](#approve-a-cart-payment). It places the order and pays it with the approved provider order.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/express-button.ts" code lang="ts" no-name -->

```ts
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
```

<!-- /automd -->

- Offer express only to shoppers who are not logged in. The approval replaces a customer's context with a new guest.
- Offer it only for a total above 0. A zero total fails with `CONVERTER__ZERO_PRICED`.
- Remove the button once `onApprove` runs. Another click registers another guest.
- Do not offer express for a cart with subscription items. The library cannot see them in the cart.

### Vaulting

Vaulting saves a PayPal account or a card for the customer's next checkout. It works with `buttons()` using `funding: "paypal"` and with `cardFields()`. Pay Later, Apple Pay, and Google Pay reject `requestVault: true` with `UNSUPPORTED_CAPABILITY`. Offer saving and saved methods to registered customers only. A guest cannot sign in again, so a method saved for a guest is never offered back.

#### Save a method

Set `checkout.requestVault` to `true`. The library reads it when it creates the provider order, so a checkbox can change it after setup, for example in `onClick` or `onBeforeSubmit`.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/vault-request.html" code lang="html" no-name -->

```html
<div id="card-number"></div>
<div id="card-expiry"></div>
<div id="card-cvv"></div>
<label id="save-card-option">
  <input type="checkbox" id="save-card" />
  Save this card for the next purchase
</label>
<button type="button" id="card-pay">Pay</button>
```

<!-- /automd -->

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/vault-request.ts" code lang="ts" no-name -->

```ts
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
```

<!-- /automd -->

#### Pay with a saved method

Call `vault("paypal")` or `vault("card")` before mounting the matching surface. The result is `null` when vaulting is disabled for the shop. A non-null `identifier` means the customer has a saved method: show it and skip `buttons()` or `cardFields()`, because those surfaces always start a new PayPal session.

To pay with the saved method, select that payment method, place the Shopware order, and POST `/store-api/handle-payment` directly without `sp-id`. Shopware Payments then charges the saved method. `handlePayment()` needs a `providerOrderId` or the Pay upon Invoice fields, so it cannot make this call.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/vault-saved-method.ts" code lang="ts" no-name -->

```ts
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
```

<!-- /automd -->

`vault()` resolves `{ identifier: null }` when the context has no customer, and also when the lookup fails. The surface then mounts as if nothing were saved, and the failure is logged with `console.warn`. `deleteVault()` rejects with `step: "submit"` when the context has no customer. Lookups are not cached, so call `vault()` again after `deleteVault()` or after a payment.

### Pay upon Invoice

`payUponInvoice()` adds a birth date input and a phone input to two elements you provide, and it starts PayPal FraudNet. It creates no provider order. Shopware Payments creates the PayPal order later, from the fields `handlePayment()` sends.

Shopware Payments accepts the method for a German billing address, EUR, and an order of physical goods between €5 and €2,500. The Store API route `/store-api/checkout/gateway` lists the payment methods and hides this one when the cart does not fit.

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/pay-upon-invoice.html" code lang="html" no-name -->

```html
<label>
  Date of birth
  <span id="pui-birth-date"></span>
</label>
<label>
  Phone number
  <span>+49</span>
  <span id="pui-phone-number"></span>
</label>
<button type="button" id="pui-pay" disabled>Buy now</button>
```

<!-- /automd -->

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/pay-upon-invoice.ts" code lang="ts" no-name -->

```ts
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
```

<!-- /automd -->

The steps in that snippet:

- Select Pay upon Invoice on the Store API context and call `payUponInvoice()`.
- When the shopper buys, call `submit()` before placing the order. It resolves `null` while a field is invalid and focuses that field. Otherwise it resolves the five `sp-pui-*` fields. It rejects with `SCRIPT_NOT_LOADED` when FraudNet is blocked, and the next call tries again.
- Place the order and call `handlePayment()` with that result as `payUponInvoice`. `finishUrl` and `errorUrl` are required here, because the shopper has no other page to return to.
- Follow `redirectUrl`. It leads to a waiting page and ends on `finishUrl`, or on `errorUrl` with an `error-code` parameter when PayPal declines.

On the finish page, show the bank details the shopper transfers the amount to. Pass the id of the order's latest transaction:

<!-- automd:file src="examples/docs-code-examples/src/generated/integrations/payments/shopware-payments/pay-upon-invoice-instructions.ts" code lang="ts" no-name -->

```ts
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
```

<!-- /automd -->

`null` means PayPal has not confirmed the invoice yet, or this customer may not read the details. Offer to check again. The call rejects when the context has no customer.

To pay a declined order again, call `orderSetPayment post /order/payment` first, as in [Pay an existing order](#pay-an-existing-order). Without it `handlePayment()` charges nothing and returns no `redirectUrl`.

The page provides the following itself:

- The labels and the error messages. Put each host element inside a `<label>`, and take the field state from `onValidationChange`.
- `+49` next to the phone input. The dialling code is fixed, and a leading `+49`, `0049`, or `0` in the input is removed.
- Ratepay's consent text before the buy button, and the transfer notice next to the bank details.
- A Content Security Policy that allows `https://c.paypal.com` for scripts, frames, and images, and `https://b.stats.paypal.com` for images.

The two inputs belong to no form, so a hidden one neither blocks nor joins your own form. The waiting page uses the Store API context language. Pass `locale`, such as `en-GB`, to `handlePayment()` to change it. Shopware Payments saves the birth date and the phone number to the customer, so a later checkout can pass `customer.birthday` and the billing address `phoneNumber` as `defaultValues`. `customerServiceInstructions` on the handle is the shop's customer service text for the invoice, or `null`.

## Not supported

::: warning
**Subscription checkout** is not supported. Wallet and card setup reject subscription data, including a cart that mixes subscription and one-time items. Do not use these payment flows for subscription orders.
:::
