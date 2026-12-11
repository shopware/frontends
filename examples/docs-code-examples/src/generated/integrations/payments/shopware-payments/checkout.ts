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
