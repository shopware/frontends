import { describe, expect, it } from "vitest";

import { getAddToCartOutcome } from "./getAddToCartOutcome";

const cartError = (messageKey: string, id = "") => ({
  key: `${messageKey}${id}`,
  level: 10 as const,
  message: messageKey,
  messageKey,
});
const bundleAdded = cartError("bundle-items-has-been-added", "-bundle");
const discountRemoved = cartError("bundle-discount-removed", "-other-bundle");
const stockReached = cartError("product-stock-reached", "product");

type Cart = NonNullable<Parameters<typeof getAddToCartOutcome>[1]>;
const cartWith = (...ids: string[]) =>
  ({ lineItems: ids.map((referencedId) => ({ referencedId })) }) as Cart;

describe("getAddToCartOutcome", () => {
  it("reports a bundle as added although only its items are in the cart", () => {
    expect(
      getAddToCartOutcome("bundle", cartWith("item"), [bundleAdded]),
    ).toEqual({ status: "added", errors: [] });
  });

  it("reports a bundle as added next to leftover cart errors", () => {
    expect(
      getAddToCartOutcome("bundle", cartWith("item"), [
        discountRemoved,
        stockReached,
        bundleAdded,
      ]),
    ).toEqual({ status: "added", errors: [discountRemoved, stockReached] });
  });

  it("reports a bundle the backend dropped as not added", () => {
    expect(
      getAddToCartOutcome("bundle", cartWith("item"), [discountRemoved]).status,
    ).toBe("notAdded");
  });

  it("rejects a bundle whose items are short of stock", () => {
    const insufficientStock = cartError("bundle-insufficient-stock", "-bundle");

    expect(
      getAddToCartOutcome("bundle", cartWith("item"), [insufficientStock]),
    ).toEqual({ status: "rejected", errors: [insufficientStock] });
  });

  it("does not take the notice of another bundle as success", () => {
    expect(
      getAddToCartOutcome("other", cartWith("item"), [bundleAdded]).status,
    ).toBe("notAdded");
  });

  it("reports a product found in the cart as added", () => {
    expect(
      getAddToCartOutcome("product", cartWith("product"), [discountRemoved])
        .status,
    ).toBe("added");
  });

  it("reports a product missing from the cart as not added", () => {
    expect(getAddToCartOutcome("product", cartWith(), []).status).toBe(
      "notAdded",
    );
  });

  it("reports a product as added next to an error of another product", () => {
    expect(
      getAddToCartOutcome("other", cartWith("product", "other"), [
        stockReached,
      ]),
    ).toEqual({ status: "added", errors: [stockReached] });
  });

  it("rejects a product when the cart returns an error for it", () => {
    expect(
      getAddToCartOutcome("product", cartWith("product"), [stockReached]),
    ).toEqual({ status: "rejected", errors: [stockReached] });
  });
});
