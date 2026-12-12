import { afterEach, describe, expect, it, vi } from "vitest";
import { computed, effectScope, ref } from "vue";
import type { EffectScope } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import type { RouteLocationRaw, Router } from "vue-router";

import type { Schemas } from "#shopware";

import { LISTING_INCLUDES } from "./answers";
import { trackNavigations } from "./guards";
import { createWebMcpHandlers } from "./handlers";
import type { WebMcpPage } from "./handlers";

const ID = "019e6ec6e53f72edb6472e71f78cf831";
const PRODUCT = {
  id: ID,
  translated: { name: "Wooden iPlug", description: "<p>Hand made.</p>" },
  calculatedPrice: { unitPrice: 98.09 },
  available: true,
};
const LISTING = { elements: [PRODUCT], total: 1, sorting: "name-asc" };
const STOCK = {
  "product-stock-reached": {
    messageKey: "product-stock-reached",
    message: "Only 1 left.",
  },
};

function line(quantity = 1) {
  return {
    id: "line-1",
    type: "product",
    referencedId: ID,
    label: "Wooden iPlug",
    quantity,
    price: { unitPrice: 98.09, totalPrice: 98.09 * quantity },
  };
}

function cartOf(lineItems: object[], errors = {}) {
  return { lineItems, errors } as unknown as Schemas["Cart"];
}

/** Answers the cart writes the way the Store API does: with the whole cart. */
function cartWrite(operation: string, body?: Record<string, unknown>) {
  const [item] = (body?.items as { quantity?: number }[] | undefined) ?? [];
  if (operation.startsWith("removeLineItem")) return cartOf([]);
  if (/^(add|update)LineItem/.test(operation)) {
    return cartOf([line(item?.quantity)]);
  }
  return undefined;
}

function category(id: string, name: string, children?: Schemas["Category"][]) {
  return {
    id,
    type: "page",
    translated: { name },
    children,
  } as unknown as Schemas["Category"];
}

/** A promise the test settles by hand. */
function gate<T>() {
  let open = (_value: T) => {};
  const closed = new Promise<T>((resolve) => {
    open = resolve;
  });
  return { closed, open };
}

const running = () => new AbortController().signal;
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const now = () => performance.now();
/** Lets the clock move on, so a navigation comes after the call. */
const later = () => new Promise((resolve) => setTimeout(resolve, 2));

/** Node has no DOMParser. This one returns fixed text, no HTML is parsed. */
function stubDomParser() {
  vi.stubGlobal(
    "DOMParser",
    class {
      parseFromString() {
        return { body: { textContent: " Hand  made. " } };
      }
    },
  );
}

const scopes: EffectScope[] = [];
afterEach(() => {
  for (const scope of scopes.splice(0)) scope.stop();
  vi.unstubAllGlobals();
});

/**
 * A page with a real router and a cart kept in memory. The navigation tracker
 * starts with the app, like the plugin starts it. `beforeTools` runs between
 * app start and the tools' setup.
 */
async function shop(
  stored?: Schemas["Cart"],
  { beforeTools }: { beforeTools?: (router: Router) => Promise<void> } = {},
) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/:path(.*)*", component: {} }],
  });
  await router.push("/");
  const navigations = trackNavigations(router);
  if (beforeTools) await beforeTools(router);
  const cart = ref(stored);
  const keep = (next: Schemas["Cart"]) => {
    cart.value = next;
    return next;
  };
  const invoke = vi.fn(
    async (
      operation: string,
      options?: { body?: Record<string, unknown> },
    ): Promise<{ data: unknown }> => ({
      data: cartWrite(operation, options?.body),
    }),
  );
  const page = {
    apiClient: { invoke },
    invokeRead: vi.fn(),
    cart: {
      cart,
      cartItems: computed(() => cart.value?.lineItems ?? []),
      isEmpty: computed(() => !cart.value?.lineItems?.length),
      subtotal: computed(() => 0),
      totalPrice: computed(() => 0),
      refreshCart: vi.fn(async (next?: Schemas["Cart"]) =>
        keep(next ?? cart.value ?? cartOf([])),
      ),
    },
    currency: ref({ isoCode: "EUR" }),
    navigation: {
      navigationElements: ref([category("c1", "Candles")]),
      loadNavigationElements: vi.fn(async () => {}),
    },
    resolvePath: vi.fn(async () => null),
    notifications: { pushSuccess: vi.fn(), pushWarning: vi.fn() },
    i18n: {
      t: (key: string) => `t(${key})`,
      te: (key: string) => key.startsWith("errors."),
      locale: ref("en-GB"),
    },
    localePath: (path: string) => path,
    router,
    navigate: (to: RouteLocationRaw) => router.push(to),
    nextPage: async () => {},
    navigations,
  };
  const scope = effectScope();
  scopes.push(scope);
  const handlers = scope.run(() =>
    createWebMcpHandlers(page as unknown as WebMcpPage),
  );
  if (!handlers) throw new Error("The scope is not active.");
  return { page, cart, keep, router, handlers };
}

const ADD = "addLineItem post /checkout/cart/line-item";
const ADD_ONE = { body: { items: [{ id: ID, quantity: 1, type: "product" }] } };

describe("add_to_cart", () => {
  it("waits for the page's first cart read before it writes", async () => {
    const { page, cart, handlers } = await shop();
    const answer = handlers.add_to_cart({ productId: ID }, running());
    await settle();
    expect(page.apiClient.invoke).not.toHaveBeenCalled();

    cart.value = cartOf([]);
    await answer;
    expect(page.apiClient.invoke).toHaveBeenCalledWith(
      ADD,
      expect.objectContaining(ADD_ONE),
    );
    // The write's own answer is stored, no re-read.
    expect(page.cart.refreshCart).not.toHaveBeenCalledWith();
  });

  it("confirms a clean add with the shop's own message", async () => {
    const { page, cart, handlers } = await shop(cartOf([]));
    const signal = running();
    const answer = await handlers.add_to_cart({ productId: ID }, signal);
    expect(page.apiClient.invoke).toHaveBeenCalledWith(ADD, {
      ...ADD_ONE,
      fetchOptions: { signal },
    });
    expect(answer).toMatchObject({ items: [{ productId: ID }], warnings: [] });
    expect(cart.value?.lineItems).toHaveLength(1);
    expect(page.notifications.pushSuccess).toHaveBeenCalledWith(
      "Wooden iPlug t(product.addedToCart)",
      expect.anything(),
    );
  });

  it("tells the shopper and the agent about the cart's problems", async () => {
    const { page, handlers } = await shop(cartOf([]));
    page.apiClient.invoke.mockResolvedValueOnce({
      data: cartOf([line()], STOCK),
    });
    const answer = await handlers.add_to_cart({ productId: ID }, running());
    expect(answer.warnings).toEqual(["t(errors.product-stock-reached)"]);
    expect(page.notifications.pushWarning).toHaveBeenCalledWith(
      "t(errors.product-stock-reached)",
    );
    expect(page.notifications.pushSuccess).not.toHaveBeenCalled();
    // Stored as the write answered, not through the shop's shared error list.
    expect(page.cart.refreshCart).toHaveBeenCalledWith(
      expect.objectContaining({ errors: STOCK }),
    );
  });

  it("shows no success message when the only warning is too long for the answer", async () => {
    const { page, handlers } = await shop(cartOf([]));
    page.i18n.t = () => "x".repeat(400);
    page.apiClient.invoke.mockResolvedValueOnce({
      data: cartOf([line()], STOCK),
    });
    const answer = await handlers.add_to_cart({ productId: ID }, running());
    expect(answer.warnings).toEqual(["x".repeat(297)]);
    expect(page.notifications.pushWarning).toHaveBeenCalledWith(
      "x".repeat(400),
    );
    expect(page.notifications.pushSuccess).not.toHaveBeenCalled();
  });

  it("says why when the product did not land in the cart", async () => {
    const { page, handlers } = await shop(cartOf([]));
    page.apiClient.invoke.mockResolvedValueOnce({ data: cartOf([]) });
    await expect(
      handlers.add_to_cart({ productId: ID }, running()),
    ).rejects.toThrow("If it has variants");
  });

  it("never writes for a call that was stopped while it waited", async () => {
    const { page, cart, handlers } = await shop();
    const controller = new AbortController();
    const answer = handlers.add_to_cart({ productId: ID }, controller.signal);
    controller.abort(new Error("cancelled"));
    await expect(answer).rejects.toThrow("cancelled");

    cart.value = cartOf([]);
    await settle();
    expect(page.apiClient.invoke).not.toHaveBeenCalled();
  });

  it("shows nothing more and reads the cart again when the call stops during the write", async () => {
    const { page, handlers } = await shop(cartOf([]));
    const controller = new AbortController();
    page.apiClient.invoke.mockImplementationOnce(async () => {
      controller.abort();
      return { data: cartOf([line()], STOCK) };
    });
    const answer = await handlers.add_to_cart(
      { productId: ID },
      controller.signal,
    );
    expect(answer.items).toHaveLength(1);
    expect(page.notifications.pushWarning).not.toHaveBeenCalled();
    expect(page.notifications.pushSuccess).not.toHaveBeenCalled();
    expect(page.cart.refreshCart).toHaveBeenCalledWith();
  });

  it("reads the cart again when a stopped write fails, as the shop may have applied it", async () => {
    const { page, handlers } = await shop(cartOf([]));
    const controller = new AbortController();
    page.apiClient.invoke.mockImplementationOnce(async () => {
      controller.abort(new Error("cancelled"));
      throw controller.signal.reason;
    });
    await expect(
      handlers.add_to_cart({ productId: ID }, controller.signal),
    ).rejects.toThrow("cancelled");
    expect(page.cart.refreshCart).toHaveBeenCalledWith();
  });
});

describe("update_cart_item", () => {
  it("fills the stock message with the name and quantity the shop sends", async () => {
    const { page, handlers } = await shop(cartOf([line()]));
    page.i18n.t = (key: string, params?: Record<string, unknown>) =>
      `${key}: ${params?.name} x ${params?.quantity}`;
    // The shape Shopware sends, also the fields the generated type leaves out.
    const stock = {
      messageKey: "product-stock-reached",
      message: "The product Wooden iPlug is only available 100 times",
      name: "Wooden iPlug",
      quantity: 100,
      parameters: { name: "Wooden iPlug", quantity: 100 },
    };
    page.apiClient.invoke.mockResolvedValueOnce({
      data: cartOf([line(100)], { "product-stock-reached-1": stock }),
    });
    const answer = await handlers.update_cart_item(
      { productId: ID, quantity: 500 },
      running(),
    );
    const message = "errors.product-stock-reached: Wooden iPlug x 100";
    expect(answer.warnings).toEqual([message]);
    expect(page.notifications.pushWarning).toHaveBeenCalledWith(message);
  });

  it("changes the quantity, and 0 removes the item", async () => {
    const { page, handlers } = await shop(cartOf([line(2)]));
    const signal = running();
    await handlers.update_cart_item({ productId: ID, quantity: 3 }, signal);
    expect(page.apiClient.invoke).toHaveBeenCalledWith(
      "updateLineItem patch /checkout/cart/line-item",
      {
        body: { items: [{ id: "line-1", quantity: 3 }] },
        fetchOptions: { signal },
      },
    );

    await handlers.update_cart_item({ productId: ID, quantity: 0 }, running());
    expect(page.apiClient.invoke).toHaveBeenCalledWith(
      "removeLineItem post /checkout/cart/line-item/delete",
      expect.objectContaining({ body: { ids: ["line-1"] } }),
    );
  });

  it("refuses a product that is not in the cart", async () => {
    const { page, handlers } = await shop(cartOf([]));
    await expect(
      handlers.update_cart_item({ productId: ID, quantity: 1 }, running()),
    ).rejects.toThrow("not in the cart");
    expect(page.apiClient.invoke).not.toHaveBeenCalled();
  });
});

describe("go_to_checkout", () => {
  it("opens checkout", async () => {
    const { router, handlers } = await shop(cartOf([line()]));
    expect(await handlers.go_to_checkout({}, running(), now())).toEqual({
      url: "/checkout",
    });
    expect(router.currentRoute.value.path).toBe("/checkout");
  });

  it("refuses an empty cart", async () => {
    const { handlers } = await shop(cartOf([]));
    await expect(handlers.go_to_checkout({}, running(), now())).rejects.toThrow(
      "empty",
    );
  });

  it("keeps a shopper who opened another page meanwhile", async () => {
    const { cart, router, handlers } = await shop();
    const answer = handlers.go_to_checkout({}, running(), now());
    await later();
    await router.push("/wooden-iplug");
    cart.value = cartOf([line()]);
    await expect(answer).rejects.toThrow("opened another page");
    expect(router.currentRoute.value.path).toBe("/wooden-iplug");
  });
});

describe("search_products and browse_category", () => {
  it("open the list with the same filters and order, asking only for the listed fields", async () => {
    const { page, router, handlers } = await shop();
    page.apiClient.invoke.mockResolvedValueOnce({ data: LISTING });
    const signal = running();
    const answer = await handlers.search_products(
      { query: "iplug", maxPrice: 100 },
      signal,
      now(),
    );
    expect(page.apiClient.invoke).toHaveBeenCalledWith(
      "searchPage post /search",
      {
        body: expect.objectContaining({
          search: "iplug",
          limit: 10,
          "max-price": 100,
          includes: LISTING_INCLUDES,
        }),
        fetchOptions: { signal },
      },
    );
    expect(router.currentRoute.value.path).toBe("/search");
    expect(router.currentRoute.value.query).toEqual({
      search: "iplug",
      "max-price": "100",
      order: "name-asc",
    });
    expect(answer).not.toHaveProperty("hint");
  });

  it("do not move a shopper who opened another page while the list loaded", async () => {
    const { page, router, handlers } = await shop();
    const read = gate<{ data: typeof LISTING }>();
    page.apiClient.invoke.mockReturnValueOnce(read.closed);
    const answer = handlers.search_products(
      { query: "iplug" },
      running(),
      now(),
    );
    await later();
    await router.push("/wooden-iplug");
    read.open({ data: LISTING });
    expect((await answer).hint).toContain("not on screen");
    expect(router.currentRoute.value.path).toBe("/wooden-iplug");
  });

  it("do not move a shopper who opened another page while the call waited in the queue", async () => {
    const { page, router, handlers } = await shop();
    page.apiClient.invoke.mockResolvedValueOnce({ data: LISTING });
    const madeAt = now();
    await later();
    await router.push("/wooden-iplug");
    const answer = await handlers.search_products(
      { query: "iplug" },
      running(),
      madeAt,
    );
    expect(answer.hint).toContain("not on screen");
    expect(router.currentRoute.value.path).toBe("/wooden-iplug");
  });

  it("do not move a shopper who opened a page before the tools were set up", async () => {
    const madeAt = now();
    const { page, router, handlers } = await shop(undefined, {
      beforeTools: async (router) => {
        await later();
        await router.push("/wooden-iplug");
      },
    });
    page.apiClient.invoke.mockResolvedValueOnce({ data: LISTING });
    const answer = await handlers.search_products(
      { query: "iplug" },
      running(),
      madeAt,
    );
    expect(answer.hint).toContain("not on screen");
    expect(router.currentRoute.value.path).toBe("/wooden-iplug");
  });

  it("do not count a list that an earlier call opened as the shopper's page", async () => {
    const { page, router, handlers } = await shop();
    page.apiClient.invoke.mockResolvedValue({ data: LISTING });
    const madeAt = now();
    await later();
    await handlers.search_products({ query: "iplug" }, running(), now());
    await handlers.browse_category({ category: "candles" }, running(), madeAt);
    expect(router.currentRoute.value.path).toBe("/navigation/c1");
  });

  it("answer an unknown category with the menu names", async () => {
    const { handlers } = await shop();
    expect(
      await handlers.browse_category({ category: "Sale" }, running(), now()),
    ).toEqual({
      error: "The shop menu has no category with this name.",
      categories: ["Candles"],
    });
  });

  it("tell two categories with the same name apart by their parent", async () => {
    const { page, handlers } = await shop();
    page.navigation.navigationElements.value = [
      category("men", "Men", [category("men-shoes", "Shoes")]),
      category("women", "Women", [category("women-shoes", "Shoes")]),
    ];
    expect(
      await handlers.browse_category({ category: "Shoes" }, running(), now()),
    ).toEqual({
      error: expect.stringContaining("more than once"),
      categories: ["Men > Shoes", "Women > Shoes"],
    });
    expect(
      await handlers.browse_category({ category: "Sale" }, running(), now()),
    ).toMatchObject({
      categories: ["Men", "Women", "Men > Shoes", "Women > Shoes"],
    });

    page.apiClient.invoke.mockResolvedValueOnce({ data: LISTING });
    await handlers.browse_category(
      { category: "women > shoes" },
      running(),
      now(),
    );
    expect(page.apiClient.invoke).toHaveBeenCalledWith(
      "readProductListing post /product-listing/{categoryId}",
      expect.objectContaining({ pathParams: { categoryId: "women-shoes" } }),
    );
  });

  it("say so when the shop menu did not load", async () => {
    const { page, handlers } = await shop();
    page.navigation.navigationElements.value = [];
    await expect(
      handlers.browse_category({ category: "Candles" }, running(), now()),
    ).rejects.toThrow("did not load");
  });

  it("open a menu category by its name", async () => {
    const { page, router, handlers } = await shop();
    page.apiClient.invoke.mockResolvedValueOnce({ data: LISTING });
    await handlers.browse_category({ category: "candles" }, running(), now());
    expect(page.apiClient.invoke).toHaveBeenCalledWith(
      "readProductListing post /product-listing/{categoryId}",
      expect.objectContaining({ pathParams: { categoryId: "c1" } }),
    );
    expect(router.currentRoute.value.path).toBe("/navigation/c1");
  });
});

describe("reads stop with the call", () => {
  it("get_product without productId reads the product on screen, also under a locale", async () => {
    stubDomParser();
    const { page, router, handlers } = await shop();
    page.i18n.locale.value = "de-DE";
    await router.push("/de-DE/wooden-iplug");
    page.resolvePath.mockResolvedValueOnce({
      routeName: "frontend.detail.page",
      foreignKey: ID,
    } as never);
    page.invokeRead.mockResolvedValueOnce({ data: { product: PRODUCT } });
    await handlers.get_product({}, running());
    expect(page.resolvePath).toHaveBeenCalledWith("/wooden-iplug");
    expect(page.invokeRead).toHaveBeenCalledWith(
      "readProductDetail post /product/{productId}",
      expect.objectContaining({ pathParams: { productId: ID } }),
    );
  });

  it("get_product without productId asks for one away from a product page", async () => {
    const { page, handlers } = await shop();
    await expect(handlers.get_product({}, running())).rejects.toThrow(
      "Pass a productId",
    );
    expect(page.invokeRead).not.toHaveBeenCalled();
  });

  it("get_product passes the stop signal to the product read", async () => {
    stubDomParser();
    const { page, handlers } = await shop();
    page.invokeRead.mockResolvedValueOnce({ data: { product: PRODUCT } });
    const signal = running();
    const answer = await handlers.get_product({ productId: ID }, signal);
    expect(page.invokeRead).toHaveBeenCalledWith(
      "readProductDetail post /product/{productId}",
      expect.objectContaining({
        pathParams: { productId: ID },
        fetchOptions: { signal },
      }),
    );
    expect(answer).toMatchObject({ productId: ID, description: "Hand made." });
  });

  it("get_cart stops waiting for a slow cart read when the call is cancelled", async () => {
    const { page, handlers } = await shop(cartOf([]));
    page.cart.refreshCart.mockReturnValueOnce(gate<Schemas["Cart"]>().closed);
    const controller = new AbortController();
    const answer = handlers.get_cart({}, controller.signal);
    await vi.waitFor(() => expect(page.cart.refreshCart).toHaveBeenCalled());
    controller.abort(new Error("cancelled"));
    await expect(answer).rejects.toThrow("cancelled");
  });
});
