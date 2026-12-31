import type { Schemas } from "#shopware";

const BUNDLE_ADDED = "bundle-items-has-been-added";
const BUNDLE_INSUFFICIENT_STOCK = "bundle-insufficient-stock";

export function getAddToCartOutcome(
  productId: string,
  cart: Pick<Schemas["Cart"], "lineItems"> | undefined,
  cartErrors: Schemas["CartError"][],
) {
  const errors = cartErrors.filter(
    ({ messageKey }) => messageKey !== BUNDLE_ADDED,
  );

  if (cartErrors.some(({ key }) => key === `${BUNDLE_ADDED}-${productId}`))
    return { status: "added", errors } as const;

  if (
    errors.some(
      ({ key, messageKey }) =>
        key === `${messageKey}${productId}` ||
        key === `${BUNDLE_INSUFFICIENT_STOCK}-${productId}`,
    )
  )
    return { status: "rejected", errors } as const;

  const isInCart =
    cart?.lineItems?.some((item) => item.referencedId === productId) ?? true;
  return { status: isInCart ? "added" : "notAdded", errors } as const;
}
