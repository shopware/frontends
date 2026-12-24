"use client";

import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useRef, useState } from "react";

import type { Schemas } from "#shopware";
import { LocaleLink } from "@/components/LocaleLink";
import { useSession } from "@/features/session/components/SessionProvider";
import { useShopwareClient } from "@/features/storefront/components/ShopwareClientContext";
import { useLocalePath, useTranslations } from "@/i18n/I18nProvider";

import { handlePayment, readOrder } from "../checkoutApi";
import type { CheckoutClient } from "../checkoutApi";
import {
  parsePaymentUrl,
  paymentReturnUrls,
  redirectToPayment,
} from "../paymentRedirect";
import { OrderConfirmation } from "./OrderConfirmation";
import { SuccessSkeleton } from "./SuccessSkeleton";

type OrderLoad =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; order: Schemas["Order"] };

export type SuccessPageContentProps = {
  params: Promise<{ id: string }>;
};

export function SuccessPageContent({ params }: SuccessPageContentProps) {
  const { id } = use(params);
  return <OrderSuccess key={id} orderId={id} />;
}

function OrderSuccess({ orderId }: { orderId: string }) {
  const router = useRouter();
  const session = useSession();
  const getClient = useShopwareClient();
  const t = useTranslations();
  const localePath = useLocalePath();
  const [orderLoad, setOrderLoad] = useState<OrderLoad>({ status: "loading" });
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const started = useRef(false);
  const paying = useRef(false);

  const isUserSession = session.isLoggedIn || session.isGuestSession;
  const anonymous = session.status === "ready" && !isUserSession;

  useEffect(() => {
    if (anonymous) router.replace(localePath("/"));
  }, [anonymous, router, localePath]);

  const startPayment = useCallback(
    async (client: CheckoutClient) => {
      if (paying.current) return;
      paying.current = true;
      setPaymentFailed(false);
      try {
        const { redirectUrl } = await handlePayment(client, {
          orderId,
          ...paymentReturnUrls(window.location.origin, orderId, localePath),
        });
        setPaymentUrl(parsePaymentUrl(redirectUrl));
      } catch (error) {
        console.error("[Checkout] handling the payment failed", error);
        setPaymentFailed(true);
      } finally {
        paying.current = false;
      }
    },
    [orderId, localePath],
  );

  async function retryPayment() {
    try {
      await startPayment(await getClient());
    } catch (error) {
      console.error("[Checkout] the Store API client is not available", error);
      setPaymentFailed(true);
    }
  }

  useEffect(() => {
    if (session.status === "loading" || anonymous) return;
    if (started.current) return;
    started.current = true;

    async function load() {
      let client;
      let order: Schemas["Order"] | null;
      try {
        client = await getClient();
        order = await readOrder(client, orderId);
      } catch (error) {
        console.error("[Checkout] reading the order failed", error);
        setOrderLoad({ status: "error" });
        return;
      }
      if (!order) {
        setOrderLoad({ status: "error" });
        return;
      }
      setOrderLoad({ status: "ready", order });
      await startPayment(client);
    }

    void load();
  }, [session.status, anonymous, getClient, orderId, startPayment]);

  if (orderLoad.status === "error") {
    return (
      <div className="mx-auto w-full max-w-screen-2xl px-4 py-24 text-center md:px-8 md:py-32">
        <p role="alert" className="mb-10 text-lg text-surface-on-surface">
          {t("checkout.success.loadError")}
        </p>
        <LocaleLink
          href="/"
          className="inline-flex items-center justify-center rounded-sm bg-shell-ink px-8 py-4 text-center text-xs leading-5 font-semibold tracking-[0.14em] text-shell-on-ink uppercase transition-colors hover:bg-shell-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shell-ink"
        >
          {t("checkout.success.continueShopping")}
        </LocaleLink>
      </div>
    );
  }

  if (orderLoad.status === "loading" || anonymous) {
    return <SuccessSkeleton />;
  }

  return (
    <OrderConfirmation
      order={orderLoad.order}
      paymentUrl={paymentUrl}
      onGoToPayment={redirectToPayment}
      paymentFailed={paymentFailed}
      onRetryPayment={() => {
        void retryPayment();
      }}
      showAccountLink={session.isLoggedIn}
    />
  );
}
