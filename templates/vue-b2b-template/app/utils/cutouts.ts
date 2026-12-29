import type { Schemas } from "#shopware";

const CUTOUTS = new Set(
  Object.entries({ HD: 6, WW: 6, GL: 6, FW: 6, TL: 6 })
    .flatMap(([area, count]) =>
      Array.from({ length: count }, (_, i) => `ws-${area}-00${i + 1}`),
    )
    .map((name) => name.toLowerCase()),
);

export function getCutout(source?: string) {
  const name = source?.includes("b2b-test-safety-helmet")
    ? "ws-hd-001"
    : source?.toLowerCase().match(/ws-[a-z]{2}-\d{3}/)?.[0];
  return name && CUTOUTS.has(name) ? `/kit/${name}.webp` : undefined;
}

export function getProductCutout(product: Schemas["Product"]) {
  return getCutout(product.productNumber);
}
