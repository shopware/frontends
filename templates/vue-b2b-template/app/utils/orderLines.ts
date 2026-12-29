type TieredProduct = {
  id: string;
  calculatedPrice?: { unitPrice: number };
  calculatedPrices?: { unitPrice: number; quantity: number }[];
};

export type SizeQuantities = Record<string, number>;

export type OrderProduct<T extends TieredProduct = TieredProduct> = {
  product: T;
  sizes: { label: string; variant: T }[];
};

export type OrderLine = { id: string; quantity: number; unitPrice: number };

export function getTierRanges(product: TieredProduct) {
  const tiers = product.calculatedPrices ?? [];
  if (tiers.length < 2) {
    return [
      {
        from: 1,
        unitPrice:
          tiers[0]?.unitPrice ?? product.calculatedPrice?.unitPrice ?? 0,
      },
    ];
  }
  return tiers.map((tier, index) => ({
    from: (tiers[index - 1]?.quantity ?? 0) + 1,
    unitPrice: tier.unitPrice,
  }));
}

export function getUnitPrice(product: TieredProduct, quantity: number) {
  const ranges = getTierRanges(product);
  return (
    ranges.findLast((range) => range.from <= quantity)?.unitPrice ??
    ranges[0]?.unitPrice ??
    0
  );
}

export function getSizeLines(
  { sizes }: OrderProduct,
  quantities: SizeQuantities,
): OrderLine[] {
  return sizes.flatMap(({ label, variant }) => {
    const quantity = quantities[label] ?? 0;
    return quantity > 0
      ? [
          {
            id: variant.id,
            quantity,
            unitPrice: getUnitPrice(variant, quantity),
          },
        ]
      : [];
  });
}

export function getCrewLines(
  item: OrderProduct,
  crew: number,
  quantities: SizeQuantities,
): OrderLine[] {
  const { product } = item;
  if (!item.sizes.length) {
    return [
      {
        id: product.id,
        quantity: crew,
        unitPrice: getUnitPrice(product, crew),
      },
    ];
  }
  const lines = getSizeLines(item, quantities);
  const open = crew - sumQuantities(quantities);
  return open > 0
    ? [
        ...lines,
        { id: product.id, quantity: open, unitPrice: getUnitPrice(product, 1) },
      ]
    : lines;
}

export function sumQuantities(quantities: SizeQuantities) {
  return Object.values(quantities).reduce((sum, value) => sum + value, 0);
}

export function sumLines(lines: OrderLine[]) {
  return lines.reduce(
    (sum, line) => sum + Math.round(line.quantity * line.unitPrice * 100) / 100,
    0,
  );
}

export function spreadEvenly(labels: string[], crew: number): SizeQuantities {
  return Object.fromEntries(
    labels.map((label, index) => [
      label,
      Math.floor(crew / labels.length) + (index < crew % labels.length ? 1 : 0),
    ]),
  );
}
