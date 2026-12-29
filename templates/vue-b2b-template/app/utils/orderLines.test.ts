import { describe, expect, it } from "vitest";

import {
  getCrewLines,
  getTierRanges,
  getUnitPrice,
  spreadEvenly,
  sumLines,
  sumQuantities,
} from "./orderLines";

const tiers = [
  { quantity: 9, unitPrice: 10 },
  { quantity: 49, unitPrice: 9 },
  { quantity: 50, unitPrice: 8 },
];
const helmet = { id: "helmet", calculatedPrices: tiers };
const boots = {
  product: { id: "boots", calculatedPrices: tiers },
  sizes: ["41", "42"].map((label) => ({
    label,
    variant: { id: `boots-${label}`, calculatedPrices: tiers },
  })),
};

describe("orderLines", () => {
  it("turns Shopware's upper bounds into starting quantities", () => {
    expect(getTierRanges(helmet).map(({ from }) => from)).toEqual([1, 10, 50]);
  });

  it.each([
    [1, 10],
    [9, 10],
    [10, 9],
    [49, 9],
    [50, 8],
    [500, 8],
  ])("prices %i pieces at %i each", (quantity, unitPrice) => {
    expect(getUnitPrice(helmet, quantity)).toBe(unitPrice);
  });

  it("uses the plain price without tiers", () => {
    expect(
      getUnitPrice({ id: "a", calculatedPrice: { unitPrice: 5 } }, 20),
    ).toBe(5);
  });

  it("orders a product without sizes once per person", () => {
    expect(getCrewLines({ product: helmet, sizes: [] }, 12, {})).toEqual([
      { id: "helmet", quantity: 12, unitPrice: 9 },
    ]);
  });

  it("prices each size by its own quantity, like the cart", () => {
    expect(getCrewLines(boots, 12, { "41": 10, "42": 2 })).toEqual([
      { id: "boots-41", quantity: 10, unitPrice: 9 },
      { id: "boots-42", quantity: 2, unitPrice: 10 },
    ]);
  });

  it("counts people without a size at the single piece price", () => {
    const lines = getCrewLines(boots, 12, { "41": 10 });
    expect(lines.at(-1)).toEqual({ id: "boots", quantity: 2, unitPrice: 10 });
    expect(sumLines(lines)).toBe(110);
  });

  it("spreads the whole crew over the sizes", () => {
    const spread = spreadEvenly(["S", "M", "L", "XL", "XXL"], 12);
    expect(spread).toEqual({ S: 3, M: 3, L: 2, XL: 2, XXL: 2 });
    expect(sumQuantities(spread)).toBe(12);
  });
});
