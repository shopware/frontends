"use client";

import {
  getShippingMethodDeliveryTime,
  getShippingMethodIcon,
} from "@shopware/helpers";

import type { Schemas } from "#shopware";
import { useContentLang } from "@/i18n/ContentLanguageProvider";

export type ShippingMethodsProps = {
  shippingMethods: Schemas["ShippingMethod"][];
  selectedShippingMethod: string | null;
  legend: string;
  onChange: (id: string) => void;
};

export function ShippingMethods({
  shippingMethods,
  selectedShippingMethod,
  legend,
  onChange,
}: ShippingMethodsProps) {
  const contentLang = useContentLang();
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className="grid gap-3">
        {shippingMethods.map((shippingMethod) => {
          const inputId = `shipping-method-${shippingMethod.id}`;
          const name = shippingMethod.translated?.name ?? shippingMethod.name;
          const deliveryTime = getShippingMethodDeliveryTime(shippingMethod);
          const icon = getShippingMethodIcon(shippingMethod);
          return (
            <div
              key={shippingMethod.id}
              className="rounded-sm border border-outline-outline-variant bg-surface-surface transition-colors duration-300 ease-editorial hover:border-outline-outline has-checked:border-shell-ink has-checked:bg-shell-sand has-checked:shadow-[inset_0_0_0_1px_var(--color-shell-ink)] motion-reduce:transition-none"
              data-testid="checkout-shipping-method"
            >
              <label
                htmlFor={inputId}
                className="flex cursor-pointer items-center gap-4 p-5"
              >
                <input
                  id={inputId}
                  type="radio"
                  name="shipping-method"
                  value={shippingMethod.id}
                  className="size-4 shrink-0 accent-shell-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
                  checked={selectedShippingMethod === shippingMethod.id}
                  onChange={() => onChange(shippingMethod.id)}
                />
                <span className="flex flex-col" lang={contentLang}>
                  <span className="text-sm font-medium text-surface-on-surface">
                    {name}
                  </span>
                  {deliveryTime ? (
                    <span className="mt-1 text-xs leading-5 text-surface-on-surface-variant">
                      {deliveryTime}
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
