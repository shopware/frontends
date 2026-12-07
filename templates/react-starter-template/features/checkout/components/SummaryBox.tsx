"use client";

import { cx } from "@/cms/client";
import { CartTotals } from "@/features/cart/components/CartTotals";
import { CheckoutProductTile } from "@/features/cart/components/CheckoutProductTile";
import { PromotionCodeForm } from "@/features/cart/components/PromotionCodeForm";
import { useLineItemActions } from "@/features/cart/components/useLineItemActions";
import { useCart } from "@/features/cart/useCart";
import { useTranslations } from "@/i18n/I18nProvider";

export function SummaryBox({ className }: { className?: string }) {
  const { lineItems } = useCart();
  const { remove, updateQuantity } = useLineItemActions();
  const t = useTranslations();

  function handleRemove(id: string) {
    void remove(id);
  }

  return (
    <section
      className={cx("sticky top-2 bg-shell-sand", className)}
      aria-labelledby="checkout-summary-heading"
    >
      <div className="px-6 pt-8 md:px-8">
        <h2
          id="checkout-summary-heading"
          className="font-serif text-[2rem] leading-none text-surface-on-surface"
        >
          {t("checkout.summary")}
        </h2>
      </div>
      <div className="p-6 md:p-8">
        <ul className="divide-y divide-shell-line">
          {lineItems.map((item) => (
            <li key={item.id}>
              <CheckoutProductTile
                item={item}
                className="py-6"
                onRemove={handleRemove}
                onChangeQuantity={updateQuantity}
              />
            </li>
          ))}
        </ul>

        <CartTotals />
        <PromotionCodeForm
          id="checkout-promotion-code"
          className="mt-8 border-t border-shell-line pt-6"
        />
      </div>
    </section>
  );
}
