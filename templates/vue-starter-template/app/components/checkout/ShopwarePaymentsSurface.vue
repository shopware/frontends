<script setup lang="ts">
import type {
  ApprovalResult,
  CardFieldsHandle,
  CheckoutPayload,
  ShopwarePaymentsError,
} from "../../types/shopware-payments";
import type { ShopwarePaymentsSurface } from "../../utils/shopwarePaymentsSurface";

const props = defineProps<{
  surface: ShopwarePaymentsSurface;
  checkout: CheckoutPayload;
  approve: (result: ApprovalResult) => void | Promise<void>;
  guard?: () => boolean | void | Promise<boolean | void>;
}>();

const emit = defineEmits<{
  unavailable: [];
  sessionError: [];
}>();

const { client, generation, failed } = useShopwarePayments();

const hostEl = ref<unknown>(null);
const numberEl = ref<HTMLElement | null>(null);
const expiryEl = ref<HTMLElement | null>(null);
const cvvEl = ref<HTMLElement | null>(null);
const cardFields = shallowRef<CardFieldsHandle | null>(null);
const hidden = ref(false);
const mounted = ref(false);
let renderSequence = 0;

const hostTag = computed(() => {
  switch (props.surface) {
    case "paypal":
      return "paypal-button";
    case "pay_later":
      return "paypal-pay-later-button";
    case "apple_pay":
      return "apple-pay-button";
    case "google_pay":
      return "google-pay-button";
    default:
      return null;
  }
});

function markUnavailable(error: unknown) {
  console.error("ShopwarePayments setup failed", error);
  hidden.value = true;
  cardFields.value = null;
  emit("unavailable");
}

function onError(error: ShopwarePaymentsError) {
  if (isShopwarePaymentsSetupFailure(error)) {
    markUnavailable(error);
    return;
  }

  console.error(
    "ShopwarePayments could not finish the payment session",
    error.code,
    error.step,
    error.correlationId,
  );
  emit("sessionError");
}

function resolveHost(target: unknown): HTMLElement | null {
  if (target instanceof HTMLElement) return target;
  if (
    target &&
    typeof target === "object" &&
    "$el" in target &&
    target.$el instanceof HTMLElement
  ) {
    return target.$el;
  }
  return null;
}

function onApprove(result: ApprovalResult) {
  return props.approve(result);
}

async function renderSurface() {
  const sequence = ++renderSequence;
  const payments = client.value;
  if (!payments) {
    if (failed.value)
      markUnavailable(new Error("ShopwarePayments init failed"));
    return;
  }

  hidden.value = false;
  cardFields.value = null;
  await nextTick();
  if (sequence !== renderSequence) return;

  try {
    if (props.surface === "paypal" || props.surface === "pay_later") {
      const element = resolveHost(hostEl.value);
      if (!element) return;
      await payments.buttons({
        funding: props.surface === "pay_later" ? "paylater" : "paypal",
        element,
        checkout: props.checkout,
        onApprove,
        onError,
        ...(props.guard ? { onClick: props.guard } : {}),
      });
    } else if (props.surface === "apple_pay") {
      const element = resolveHost(hostEl.value);
      if (!element) return;
      await payments.applePay({
        element,
        checkout: props.checkout,
        onApprove,
        onError,
        ...(props.guard ? { onClick: props.guard } : {}),
      });
    } else if (props.surface === "google_pay") {
      const element = resolveHost(hostEl.value);
      if (!element) return;
      await payments.googlePay({
        element,
        checkout: props.checkout,
        onApprove,
        onError,
        ...(props.guard ? { onClick: props.guard } : {}),
      });
    } else {
      const number = numberEl.value;
      const expiry = expiryEl.value;
      const cvv = cvvEl.value;
      if (
        !(number instanceof HTMLElement) ||
        !(expiry instanceof HTMLElement) ||
        !(cvv instanceof HTMLElement)
      ) {
        return;
      }
      const handle = await payments.cardFields({
        elements: { number, expiry, cvv },
        checkout: props.checkout,
        onApprove,
        onError,
        ...(props.guard ? { onBeforeSubmit: props.guard } : {}),
      });
      if (sequence !== renderSequence) return;
      cardFields.value = handle;
    }
  } catch (error) {
    if (sequence !== renderSequence) return;
    markUnavailable(error);
  }
}

onMounted(() => {
  mounted.value = true;
  void renderSurface();
});

watch([client, generation, failed, () => props.surface], () => {
  if (!mounted.value) return;
  void renderSurface();
});

async function submit() {
  await cardFields.value?.submit();
}

defineExpose({ submit });
</script>

<template>
  <div>
    <p
      v-if="hidden"
      class="mt-4 text-sm text-surface-on-surface-variant"
      role="status"
    >
      {{ $t("checkout.shopwarePayments.unavailable") }}
    </p>
    <div v-else class="mt-4">
      <component :is="hostTag" v-if="hostTag" ref="hostEl" class="block" />
      <div v-else class="flex flex-col gap-3">
        <div
          ref="numberEl"
          class="min-h-11 border border-outline-outline bg-surface-surface px-3"
        />
        <div
          ref="expiryEl"
          class="min-h-11 border border-outline-outline bg-surface-surface px-3"
        />
        <div
          ref="cvvEl"
          class="min-h-11 border border-outline-outline bg-surface-surface px-3"
        />
      </div>
    </div>
  </div>
</template>
