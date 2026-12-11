<script setup lang="ts">
import type { Schemas } from "#shopware";

import type { ApprovalResult } from "../../../../types/shopware-payments";
import type { ShopwarePaymentsSurface } from "../../../../utils/shopwarePaymentsSurface";

const props = defineProps<{
  order: Schemas["Order"];
  surface: ShopwarePaymentsSurface;
  paymentMethodId: string;
}>();

const { activate, client } = useShopwarePayments();
const { apiClient } = useShopwareContext();
const localePath = useLocalePath();
const { formatLink } = useInternationalization(localePath);

activate();

const placedOrderCheckout = {
  get order() {
    return props.order;
  },
};

async function onApprove(result: ApprovalResult) {
  const { finishUrl, errorUrl } = shopwarePaymentsReturnUrls(
    props.order.id,
    (path) => String(formatLink(path)),
  );

  try {
    await apiClient.invoke("orderSetPayment post /order/payment", {
      body: {
        orderId: props.order.id,
        paymentMethodId: props.paymentMethodId,
      },
    });

    if (!client.value) {
      window.location.assign(errorUrl);
      return;
    }

    const response = await client.value.handlePayment({
      orderId: props.order.id,
      providerOrderId: result.providerOrderId,
      contextToken: result.contextToken,
      finishUrl,
      errorUrl,
    });
    window.location.assign(response.redirectUrl || finishUrl);
  } catch (error) {
    console.error("ShopwarePayments could not handle the payment", error);
    window.location.assign(errorUrl);
  }
}
</script>

<template>
  <div class="mt-4">
    <h4 class="mb-3 text-sm font-medium text-surface-on-surface">
      {{ $t("account.orderDetails.completePayment") }}
    </h4>
    <CheckoutShopwarePaymentsSurface
      :surface="surface"
      :checkout="placedOrderCheckout"
      :approve="onApprove"
    />
  </div>
</template>
