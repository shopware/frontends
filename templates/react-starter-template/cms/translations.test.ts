import { describe, expect, it } from "vitest";

import { getCmsPlural } from "./translations";

describe("getCmsPlural", () => {
  it("picks the Polish one, few and many forms", () => {
    const message = "{count} produkt | {count} produkty | {count} produktów";

    expect(getCmsPlural(message, "pl-PL", 1)).toBe("1 produkt");
    expect(getCmsPlural(message, "pl-PL", 3)).toBe("3 produkty");
    expect(getCmsPlural(message, "pl-PL", 5)).toBe("5 produktów");
  });

  it("uses the last form for a two-form message outside one", () => {
    const message = "{count} product | {count} products";

    expect(getCmsPlural(message, "en-GB", 1)).toBe("1 product");
    expect(getCmsPlural(message, "en-GB", 3)).toBe("3 products");
  });
});
