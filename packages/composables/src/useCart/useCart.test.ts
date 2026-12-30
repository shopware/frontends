import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Schemas, operations } from "#shopware";

import { useSetup } from "../_test";
import Cart from "../mocks/Cart";
import { useCart } from "./useCart";

describe("useCart", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const itemsMock: operations["addLineItem post /checkout/cart/line-item"]["body"] =
    {
      items: [
        {
          id: "01893ed931d571718e8138e7df7d68d1",
          quantity: 1,
          referencedId: "e05e9340aff4484f9009646dfd572df9",
          type: "product",
        },
        {
          id: "01893ed931d571718e8138e7dfda5264",
          quantity: 1,
          referencedId: "482ce99edecd4579ab1a2c1807bf27d7",
          type: "product",
        },
        {
          id: "01893ed931d571718e8138e7dffd39c6",
          quantity: 2,
          referencedId: "b369bdcbfd0846acbbd8657b8dd18787",
          type: "product",
        },
      ],
    };

  const { vm, injections } = useSetup(useCart);
  injections.apiClient.invoke.mockResolvedValue({
    data: {},
  });

  it("add single product", async () => {
    expect(vm.cartItems).toEqual([]);
    expect(vm.totalPrice).toBe(0);
    expect(vm.subtotal).toBe(0);
    await vm.addProduct({
      id: itemsMock.items[0]?.referencedId as string,
      quantity: itemsMock.items[0]?.quantity,
    });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("addLineItem"),
      expect.objectContaining({
        body: {
          items: [
            {
              type: itemsMock.items[0]?.type,
              id: itemsMock.items[0]?.referencedId,
              quantity: itemsMock.items[0]?.quantity,
            },
          ],
        },
      }),
    );

    await vm.addProduct({
      id: itemsMock.items[0]?.referencedId as string,
    });

    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("addLineItem"),
      expect.objectContaining({
        body: {
          items: [
            {
              type: itemsMock.items[0]?.type,
              id: itemsMock.items[0]?.referencedId,
              quantity: 0,
            },
          ],
        },
      }),
    );
  });

  it("refresh the cart", async () => {
    await vm.refreshCart();
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("readCart"),
    );
  });

  it("refresh the cart - new cart", async () => {
    expect(await vm.refreshCart(Cart as unknown as Schemas["Cart"])).toEqual(
      Cart,
    );

    expect(vm.shippingTotal).toBe(0);
    expect(vm.subtotal).toBe(16.11);
    expect(vm.isVirtualCart).toBe(false);
    expect(vm.totalPrice).toBe(16.11);
  });

  it.each([
    { sent: ["read", "read"], answered: [1, 0], shown: 1 },
    { sent: ["read", "write"], answered: [1, 0], shown: 1 },
    { sent: ["read", "read"], answered: [0, 1], shown: 1 },
    { sent: ["write", "read"], answered: [1, 0], shown: 0 },
  ])(
    "shows cart $shown when $sent are answered in the order $answered",
    async ({ sent, answered, shown }) => {
      const answers = sent.map(() =>
        Promise.withResolvers<{ data: { token: string } }>(),
      );
      for (const { promise } of answers) {
        injections.apiClient.invoke.mockReturnValueOnce(promise);
      }

      const calls = sent.map((kind) =>
        kind === "read" ? vm.refreshCart() : vm.addProduct({ id: "product" }),
      );
      for (const index of answered) {
        answers[index]?.resolve({ data: { token: `cart-${index}` } });
        await calls[index];
      }

      expect(vm.cart?.token).toBe(`cart-${shown}`);
    },
  );

  it.each(["read", "write"])(
    "keeps the new cart when a %s from before a logout answers late",
    async (kind) => {
      const session = injections.apiClient.defaultHeaders as Record<
        string,
        string
      >;
      const late = Promise.withResolvers<{ data: { token: string } }>();
      injections.apiClient.invoke.mockReturnValueOnce(late.promise);
      session["sw-context-token"] = "customer";
      const call =
        kind === "read" ? vm.refreshCart() : vm.addProduct({ id: "product" });

      session["sw-context-token"] = "guest";
      injections.apiClient.invoke.mockResolvedValueOnce({
        data: { token: "guest" },
      });
      await vm.refreshCart();
      late.resolve({ data: { token: "customer" } });

      expect((await call).token).toBe("guest");
      expect(vm.cart?.token).toBe("guest");
      delete session["sw-context-token"];
    },
  );

  it("keeps a given cart when an older read answers late", async () => {
    const oldRead = Promise.withResolvers<{ data: { token: string } }>();
    injections.apiClient.invoke.mockReturnValueOnce(oldRead.promise);

    const read = vm.refreshCart();
    await vm.refreshCart({ token: "given-cart" } as Schemas["Cart"]);
    oldRead.resolve({ data: { token: "old-cart" } });
    await read;
    expect(vm.cart?.token).toBe("given-cart");

    injections.apiClient.invoke.mockResolvedValueOnce({
      data: { token: "new-cart" },
    });
    await vm.refreshCart();
    expect(vm.cart?.token).toBe("new-cart");
  });

  it("add set of products", async () => {
    await vm.addProducts(itemsMock.items);
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("addLineItem"),
      expect.objectContaining({
        body: itemsMock,
      }),
    );
  });

  it("change product quantity", async () => {
    await vm.changeProductQuantity({
      id: itemsMock.items[0]?.referencedId as string,
      quantity: 4,
    });
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("updateLineItem"),
      expect.objectContaining({
        body: {
          items: [
            {
              id: itemsMock.items[0]?.referencedId,
              quantity: 4,
            },
          ],
        },
      }),
    );
  });

  it("remove item", async () => {
    await vm.removeItem({
      id: "01893ed931d571718e8138e7df7d68d1",
    } as Schemas["LineItem"]);
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("removeLineItem"),
      expect.objectContaining({
        body: {
          ids: ["01893ed931d571718e8138e7df7d68d1"],
        },
      }),
    );
  });

  it("remove item by id", async () => {
    await vm.removeItemById("01893ed931d571718e8138e7df7d68d1");
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("removeLineItem"),
      expect.objectContaining({
        body: {
          ids: ["01893ed931d571718e8138e7df7d68d1"],
        },
      }),
    );
  });

  it("submitPromotionCode", async () => {
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        lineItems: [
          {
            type: "promotion",
            payload: {
              code: "3a64e872ca404522a2c5d43ebc751e6b",
            },
          },
          {
            type: "product",
            good: true,
            quantity: 1,
            id: "e05e9340aff4484f9009646dfd572df9",
          },
        ],
      },
    });

    await vm.addPromotionCode("PROMO_CODE");
    expect(injections.apiClient.invoke).toHaveBeenCalledWith(
      expect.stringContaining("addLineItem"),
      expect.objectContaining({
        body: {
          items: [
            {
              referencedId: "PROMO_CODE",
              type: "promotion",
            },
          ],
        },
      }),
    );

    expect(vm.appliedPromotionCodes).toEqual([
      {
        type: "promotion",
        payload: {
          code: "3a64e872ca404522a2c5d43ebc751e6b",
        },
      },
    ]);
    expect(vm.count).toBe(1);
    expect(vm.totalPrice).toBe(0);
  });

  it("handle api cart error", async () => {
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        errors: [
          {
            status: 400,
            code: "CHECKOUT__CART_ITEM_NOT_FOUND",
            detail: "Line item not found",
          },
        ],
      },
    });
    await vm.refreshCart();
    await vm.addProducts(itemsMock.items);
    expect(vm.consumeCartErrors()).toEqual({
      "0": {
        status: 400,
        code: "CHECKOUT__CART_ITEM_NOT_FOUND",
        detail: "Line item not found",
      },
    });

    expect(vm.consumeCartErrors()).toEqual(null);
  });

  it("should return shipping costs", async () => {
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        deliveries: [
          {
            shippingMethod: {
              id: "a9d9cc502b3547f4a89eb2830c032c78",
            },
          },
          {
            shippingMethod: {
              id: "a9d9cc502b3547f4a89eb2830c032c78",
            },
          },
        ],
      },
    });
    await vm.refreshCart();

    expect(vm.shippingCosts.length).toEqual(2);
  });

  it("should return empty shipping costs", async () => {
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        deliveries: null,
      },
    });
    await vm.refreshCart();

    expect(vm.shippingCosts.length).toEqual(0);
  });

  it("should return true for isVirtualCart when all items are digital", async () => {
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        lineItems: [
          {
            type: "product",
            good: true,
            quantity: 1,
            states: ["is-download"],
          },
        ],
      },
    });
    await vm.refreshCart();
    expect(vm.isVirtualCart).toBe(true);
  });

  it("handles cart items with optional quantity and states", async () => {
    injections.apiClient.invoke.mockResolvedValue({
      data: {
        lineItems: [
          {
            type: "product",
            good: true,
          },
        ],
      },
    });
    await vm.refreshCart();

    expect(vm.count).toBe(0);
    expect(vm.isVirtualCart).toBe(false);
  });

  it("consumeCartErrors returns null when no errors", async () => {
    await vm.refreshCart();
    expect(vm.consumeCartErrors()).toEqual(null);
  });

  it("isEmpty should return true when cart has no items", async () => {
    injections.apiClient.invoke.mockResolvedValue({
      data: { lineItems: [] },
    });
    await vm.refreshCart();
    expect(vm.isEmpty).toBe(true);
  });
});
