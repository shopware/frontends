"use client";

import { getPaymentMethodIcon } from "@shopware/helpers";

import type { Schemas } from "#shopware";
import { useContentLang } from "@/i18n/ContentLanguageProvider";

export type PaymentMethodsProps = {
  paymentMethods: Schemas["PaymentMethod"][];
  selectedPaymentMethod: string | null;
  legend: string;
  onChange: (id: string) => void;
};

export function PaymentMethods({
  paymentMethods,
  selectedPaymentMethod,
  legend,
  onChange,
}: PaymentMethodsProps) {
  const contentLang = useContentLang();
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className="grid gap-3">
        {paymentMethods.map((paymentMethod) => {
          const inputId = `payment-method-${paymentMethod.id}`;
          const name = paymentMethod.translated?.name ?? paymentMethod.name;
          const description =
            paymentMethod.translated?.description ?? paymentMethod.description;
          const icon = getPaymentMethodIcon(paymentMethod);
          return (
            <div
              key={paymentMethod.id}
              className="rounded-sm border border-outline-outline-variant bg-surface-surface transition-colors duration-300 ease-editorial hover:border-outline-outline has-checked:border-shell-ink has-checked:bg-shell-sand has-checked:shadow-[inset_0_0_0_1px_var(--color-shell-ink)] motion-reduce:transition-none"
              data-testid="checkout-payment-method"
            >
              <label
                htmlFor={inputId}
                className="flex cursor-pointer items-center gap-4 p-5"
              >
                <input
                  id={inputId}
                  type="radio"
                  name="payment-method"
                  value={paymentMethod.id}
                  className="size-4 shrink-0 accent-shell-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
                  checked={selectedPaymentMethod === paymentMethod.id}
                  onChange={() => onChange(paymentMethod.id)}
                />
                <span className="flex flex-col" lang={contentLang}>
                  <span className="text-sm font-medium text-surface-on-surface">
                    {name}
                  </span>
                  {description ? (
                    <span className="mt-1 text-xs leading-5 text-surface-on-surface-variant">
                      {description}
                    </span>
                  ) : null}
                </span>
                {icon ? (
                  <img
                    src={icon}
                    alt={name}
                    lang={contentLang}
                    height={32}
                    className="ml-auto h-8 w-auto"
                    loading="lazy"
                  />
                ) : null}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
