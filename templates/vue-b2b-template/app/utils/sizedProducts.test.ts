import { describe, expect, it } from "vitest";

import type { Schemas } from "#shopware";

import { toSizedProducts } from "./sizedProducts";

const size = (name: string, position: number) => ({
  position,
  translated: { name },
  group: { translated: { name: "Shoe Size" } },
});

const products = [
  { id: "helmet", options: null },
  { id: "boots-42", parentId: "boots", options: [size("42", 2)] },
  { id: "boots", options: null },
  { id: "boots-41", parentId: "boots", options: [size("41", 1)] },
  { id: "jacket", options: null },
  {
    id: "jacket-m-red",
    parentId: "jacket",
    options: [size("M", 1), size("Red", 1)],
  },
] as unknown as Schemas["Product"][];

describe("toSizedProducts", () => {
  const [helmet, boots, jacket] = toSizedProducts(products);

  it("keeps a product without variants", () => {
    expect(helmet).toMatchObject({ product: { id: "helmet" }, sizes: [] });
  });

  it("orders sizes by their position", () => {
    expect(boots?.sizeGroup).toBe("Shoe Size");
    expect(boots?.sizes.map(({ label }) => label)).toEqual(["41", "42"]);
  });

  it("offers no size list for variants with several options", () => {
    expect(jacket?.sizes).toEqual([]);
  });
});
