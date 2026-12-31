import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Schemas } from "#shopware";

import { useAddToCartNotification } from "./useAddToCartNotification";

const mocks = vi.hoisted(() => ({
  cartErrors: [] as unknown[],
  pushError: vi.fn(),
  pushSuccess: vi.fn(),
}));

vi.mock("@shopware/composables", () => ({
  useCmsTranslations: () => ({}),
  useCartErrorParamsResolver: () => ({
    resolveCartError: (params: { messageKey: string }) => ({
      messageKey: params.messageKey,
      params,
    }),
  }),
  useCartNotification: () => ({
    getErrorsCodes: () => mocks.cartErrors.splice(0),
  }),
  useNotifications: () => mocks,
}));

const product = { id: "product", name: "Shirt" } as Schemas["Product"];
const cart = { lineItems: [{ referencedId: "product" }] } as Schemas["Cart"];

describe("useAddToCartNotification", () => {
  beforeEach(() => {
    mocks.cartErrors.length = 0;
    vi.clearAllMocks();
  });

  it("reports a failed request and unlocks the button", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { addWithNotification, pendingProductId } =
      useAddToCartNotification();

    const request = addWithNotification(product, () =>
      Promise.reject(new Error("429")),
    );
    expect(pendingProductId.value).toBe("product");
    await request;

    expect(mocks.pushError).toHaveBeenCalledExactlyOnceWith(
      "Shirt could not be added to cart.",
    );
    expect(pendingProductId.value).toBeUndefined();
  });

  it("sends one request for a double click", async () => {
    const { addWithNotification } = useAddToCartNotification();
    const addToCart = vi.fn(async () => cart);

    await Promise.all([
      addWithNotification(product, addToCart),
      addWithNotification(product, addToCart),
    ]);

    expect(addToCart).toHaveBeenCalledOnce();
    expect(mocks.pushSuccess).toHaveBeenCalledOnce();
  });

  it.each([
    ["product-out-of-stock", "The product Shirt is not available any more"],
    [
      "purchase-steps-quantity",
      "The product Shirt is not available in this quantity. The quantity was changed to 5",
    ],
    [
      "min-order-quantity",
      "The quantity of product Shirt did not meet the minimum order quantity threshold. The quantity has automatically been increased to 5.",
    ],
  ])("shows %s without app translations", async (messageKey, message) => {
    const { addWithNotification } = useAddToCartNotification();

    await addWithNotification(product, async () => {
      mocks.cartErrors.push({
        key: `${messageKey}product`,
        messageKey,
        name: "Shirt",
        quantity: 5,
      });
      return cart;
    });

    expect(mocks.pushError).toHaveBeenCalledExactlyOnceWith(message);
    expect(mocks.pushSuccess).not.toHaveBeenCalled();
  });

  it("shows only the reason when a bundle is short of stock", async () => {
    const { addWithNotification } = useAddToCartNotification();
    const bundle = { id: "bundle", name: "Outfit" } as Schemas["Product"];

    await addWithNotification(bundle, async () => {
      mocks.cartErrors.push({
        key: "bundle-insufficient-stock-bundle",
        messageKey: "bundle-insufficient-stock",
        bundleName: "Outfit",
      });
      return cart;
    });

    expect(mocks.pushError).toHaveBeenCalledExactlyOnceWith(
      "Outfit could not be added to cart because not all of its products are available in the requested quantity.",
    );
    expect(mocks.pushSuccess).not.toHaveBeenCalled();
  });

  it("does not show errors left from an earlier cart change", async () => {
    mocks.cartErrors.push({
      key: "product-stock-reachedother",
      messageKey: "product-stock-reached",
    });
    const { addWithNotification } = useAddToCartNotification();

    await addWithNotification(product, async () => cart);

    expect(mocks.pushError).not.toHaveBeenCalled();
    expect(mocks.pushSuccess).toHaveBeenCalledOnce();
  });
});
