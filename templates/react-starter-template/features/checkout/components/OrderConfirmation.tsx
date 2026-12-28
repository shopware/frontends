"use client";

import { getShippingMethodDeliveryTime } from "@shopware/helpers";

import type { Schemas } from "#shopware";
import { BaseButton, cx } from "@/cms/client";
import { LocaleLink } from "@/components/LocaleLink";
import { Price } from "@/components/Price";
import {
  SHELL_BUTTON_PRIMARY_CLASS,
  SHELL_BUTTON_SECONDARY_CLASS,
} from "@/features/layout/shellButton";
import { defaultLocale } from "@/i18n/config";
import type { Locale } from "@/i18n/config";
import { useLocale, useTranslations } from "@/i18n/I18nProvider";

import {
  getOrderBillingAddress,
  getOrderCurrencyCode,
  getOrderPaymentMethod,
  getOrderShippingAddress,
  getOrderShippingMethod,
  getOrderTotals,
} from "../orderDetails";
import { OrderAddress } from "./OrderAddress";
import { OrderCustomerComment } from "./OrderCustomerComment";
import { OrderLineItems } from "./OrderLineItems";
import { OrderMethodCard } from "./OrderMethodCard";
import { OrderStatus } from "./OrderStatus";

const orderDateFormats = new Map<Locale, Intl.DateTimeFormat>();

function orderDateFormat(locale: Locale): Intl.DateTimeFormat {
  let format = orderDateFormats.get(locale);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    });
    orderDateFormats.set(locale, format);
  }
  return format;
}

const LINK_SHAPE_CLASS =
  "inline-flex items-center justify-center px-6 py-4 text-center text-xs leading-5 tracking-[0.14em] uppercase";

const PRIMARY_LINK_CLASS = cx(SHELL_BUTTON_PRIMARY_CLASS, LINK_SHAPE_CLASS);

const SECONDARY_LINK_CLASS = cx(SHELL_BUTTON_SECONDARY_CLASS, LINK_SHAPE_CLASS);

const MICRO_LABEL_CLASS =
  "text-[0.6875rem] font-medium tracking-[0.14em] text-surface-on-surface-variant uppercase";

export function formatOrderDate(
  date: string,
  locale: Locale = defaultLocale,
): string {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? ""
    : orderDateFormat(locale).format(parsed);
}

function SectionHeader({ title, id }: { title: string; id: string }) {
  return (
    <div className="border-b border-shell-line pb-4">
      <h2
        id={id}
        className="font-serif text-[2rem] leading-none text-surface-on-surface"
      >
        {title}
      </h2>
    </div>
  );
}

export type OrderConfirmationProps = {
  order: Schemas["Order"];
  paymentUrl: string | null;
  onGoToPayment: (url: string) => void;
  paymentFailed?: boolean;
  onRetryPayment?: () => void;
  showAccountLink?: boolean;
};

export function OrderConfirmation({
  order,
  paymentUrl,
  onGoToPayment,
  paymentFailed = false,
  onRetryPayment,
  showAccountLink = false,
}: OrderConfirmationProps) {
  const t = useTranslations();
  const locale = useLocale();
  const shippingAddress = getOrderShippingAddress(order);
  const billingAddress = getOrderBillingAddress(order);
  const shippingMethod = getOrderShippingMethod(order);
  const paymentMethod = getOrderPaymentMethod(order);
  const { subtotal, shippingCosts, total } = getOrderTotals(order);
  const currencyCode = getOrderCurrencyCode(order);
  const deliveryTime = shippingMethod
    ? getShippingMethodDeliveryTime(shippingMethod)
    : undefined;
  const orderDate = order.orderDate
    ? formatOrderDate(order.orderDate, locale)
    : "";

  return (
    <div
      className="mx-auto w-full max-w-screen-2xl px-4 pb-16 md:px-8 md:pb-24"
      data-testid="checkout-success-page"
    >
      <header className="mb-12 border-b border-shell-line pt-16 pb-12 motion-safe:animate-rise md:mb-16 md:pt-28 md:pb-20">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {order.orderNumber ? (
            <span className={MICRO_LABEL_CLASS}>
              {t("account.order.orderNumber")}{" "}
              <span
                className="text-surface-on-surface"
                data-testid="order-number"
              >
                {order.orderNumber}
              </span>
            </span>
          ) : null}
          {order.stateMachineState ? (
            <OrderStatus state={order.stateMachineState} />
          ) : null}
          {orderDate ? (
            <time
              dateTime={order.orderDate}
              className="text-sm text-surface-on-surface-variant"
            >
              {orderDate}
            </time>
          ) : null}
        </div>
        <h1 className="mt-8 max-w-5xl font-serif text-[clamp(3rem,9vw,8rem)] leading-[0.9] tracking-[-0.02em] text-surface-on-surface">
          {t("checkout.success.title")}
        </h1>
        <p className="mt-8 max-w-xl text-base leading-relaxed text-surface-on-surface-variant md:text-lg">
          {t("checkout.success.header", [order.orderNumber ?? ""])}
        </p>
      </header>

      {paymentUrl ? (
        <div
          className="mb-12 rounded-sm bg-states-info-container p-6 text-sm text-states-on-info-container"
          role="alert"
        >
          <div className="font-medium">
            {t("checkout.success.paymentProcessLabel")}
          </div>
          <p className="mt-1">{t("checkout.success.paymentInfo")}</p>
          <BaseButton
            className="mt-4"
            onClick={() => onGoToPayment(paymentUrl)}
          >
            {t("checkout.success.goToPayment")}
          </BaseButton>
        </div>
      ) : paymentFailed ? (
        <div
          className="mb-12 rounded-sm bg-states-error-container p-6 text-sm text-states-on-error-container"
          role="alert"
        >
          <p>{t("checkout.success.paymentStartFailed")}</p>
          {onRetryPayment ? (
            <BaseButton
              variant="secondary"
              className="mt-4"
              onClick={onRetryPayment}
            >
              {t("listing.retry")}
            </BaseButton>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col justify-between gap-12 lg:flex-row lg:gap-16 xl:gap-24">
        <div className="order-2 flex w-full flex-col gap-14 lg:order-1 lg:w-[55%]">
          <section aria-labelledby="order-items-heading">
            <SectionHeader
              id="order-items-heading"
              title={t("checkout.success.items")}
            />
            <div className="mt-6">
              <OrderLineItems
                lineItems={order.lineItems ?? []}
                currencyCode={currencyCode}
              />
            </div>
          </section>

          <section aria-labelledby="order-delivery-heading">
            <SectionHeader
              id="order-delivery-heading"
              title={t("checkout.success.deliveryAndPayment")}
            />
            <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
              {shippingAddress ? (
                <OrderAddress
                  address={shippingAddress}
                  label={t("checkout.shippingAddressLabel")}
                />
              ) : null}
              {billingAddress ? (
                <OrderAddress
                  address={billingAddress}
                  label={t("checkout.billingAddressLabel")}
                />
              ) : null}
              <OrderMethodCard
                label={t("checkout.paymentMethodLabel")}
                title={paymentMethod?.translated?.name ?? paymentMethod?.name}
              />
              {shippingMethod ? (
                <OrderMethodCard
                  label={t("checkout.shippingMethodLabel")}
                  title={shippingMethod.translated?.name ?? shippingMethod.name}
                  description={
                    deliveryTime
                      ? `${t("checkout.takesUpTo")} ${deliveryTime}`
                      : undefined
                  }
                />
              ) : null}
              <OrderCustomerComment
                comment={order.customerComment}
                className="sm:col-span-2"
              />
            </div>
          </section>
        </div>

        <aside className="order-1 w-full lg:order-2 lg:w-[45%]">
          <section
            className="sticky top-2 bg-shell-sand lg:top-[calc(var(--sticky-header-height)_+_1.5rem)]"
            aria-labelledby="order-summary-heading"
          >
            <div className="px-6 pt-8 md:px-8">
              <h2
                id="order-summary-heading"
                className="font-serif text-[2rem] leading-none text-surface-on-surface"
              >
                {t("checkout.summary")}
              </h2>
            </div>
            <div className="p-6 md:p-8">
              <dl className="flex flex-col gap-3 border-y border-shell-line py-5">
                <div className="flex justify-between text-sm leading-normal">
                  <dt className="text-surface-on-surface-variant">
                    {t("checkout.subtotal")}
                  </dt>
                  <dd>
                    <Price
                      value={subtotal}
                      currencyCode={currencyCode}
                      className="font-normal text-surface-on-surface"
                      data-testid="order-subtotal"
                    />
                  </dd>
                </div>
                <div className="flex justify-between text-sm leading-normal">
                  <dt className="text-surface-on-surface-variant">
                    {t("checkout.shippingPriceLabel")}
                  </dt>
                  <dd>
                    <Price
                      value={shippingCosts}
                      currencyCode={currencyCode}
                      className="font-normal text-surface-on-surface"
                      data-testid="order-shipping"
                    />
                  </dd>
                </div>
              </dl>
              <dl className="flex items-baseline justify-between pt-5">
                <dt className="text-[0.6875rem] font-medium tracking-[0.14em] text-surface-on-surface uppercase">
                  {t("checkout.totalLabel")}
                </dt>
                <dd>
                  <Price
                    value={total}
                    currencyCode={currencyCode}
                    className="text-xl leading-normal font-medium text-surface-on-surface"
                    data-testid="order-total"
                  />
                </dd>
              </dl>

              <div className="mt-8 flex flex-col gap-3">
                <LocaleLink href="/" className={PRIMARY_LINK_CLASS}>
                  {t("checkout.success.continueShopping")}
                </LocaleLink>
                {showAccountLink ? (
                  <LocaleLink
                    href={`/account/order/details/${encodeURIComponent(order.id)}`}
                    className={SECONDARY_LINK_CLASS}
                  >
                    {t("checkout.success.viewInAccount")}
                  </LocaleLink>
                ) : null}
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
