export function useAddLines() {
  const { t, te } = useI18n();
  const { addProducts } = useCart();
  const { getErrorsCodes } = useCartNotification();
  const { resolveCartError } = useCartErrorParamsResolver();
  const { pushError, pushSuccess } = useNotifications();
  const { handleApiError } = useApiErrorsResolver("add_lines");
  const isAdding = shallowRef(false);

  async function addLines(lines: OrderLine[], message: string) {
    if (isAdding.value) return false;
    isAdding.value = true;
    try {
      const cart = await addProducts(
        lines.map(({ id, quantity }) => ({ id, quantity, type: "product" })),
      );
      const errors = getErrorsCodes();
      for (const error of errors) {
        const { messageKey, params } = resolveCartError(error);
        pushError(
          te(`errors.${messageKey}`)
            ? t(`errors.${messageKey}`, params ?? {})
            : error.message,
          { persistent: true },
        );
      }
      if (errors.length) return false;

      const added = new Set(cart.lineItems?.map((item) => item.referencedId));
      if (!lines.every(({ id }) => added.has(id))) {
        pushError(t("b2b.order.incomplete"), { persistent: true });
        return false;
      }

      pushSuccess(message, {
        action: { label: t("product.viewCart"), to: "/checkout/cart" },
      });
      return true;
    } catch (error) {
      handleApiError(error);
      return false;
    } finally {
      isAdding.value = false;
    }
  }

  return { addLines, isAdding };
}
