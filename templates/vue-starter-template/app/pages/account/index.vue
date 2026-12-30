<script setup lang="ts">
const { user } = useUser();
const { pushSuccess } = useNotifications();
const { t } = useI18n();
const {
  isNewsletterSubscriber,
  newsletterUnsubscribe,
  newsletterSubscribe,
  getNewsletterStatus,
  SUBSCRIBE_KEY,
  confirmationNeeded,
} = useNewsletter();
const { handleApiError } = useApiErrorsResolver("account_newsletter_form");

const newsletter = ref(false);
const newsletterDisabled = ref(false);
const newsletterAvailable = ref(true);

async function handleNewsletterChange() {
  newsletterDisabled.value = true;

  try {
    if (newsletter.value) {
      await newsletterSubscribe({
        email: user.value?.email || "",
        option: SUBSCRIBE_KEY,
      });
      pushSuccess(t("account.overview.newsletter.messages.subscribed"));
    } else {
      await newsletterUnsubscribe(user.value?.email || "");
      pushSuccess(t("account.overview.newsletter.messages.unsubscribed"));
    }
  } catch (error) {
    handleApiError(error);
  } finally {
    newsletterDisabled.value = false;
  }
}

onBeforeMount(async () => {
  try {
    await getNewsletterStatus();
    newsletter.value = isNewsletterSubscriber.value;
  } catch (error) {
    newsletterAvailable.value = false;
    console.error("[Account] reading the newsletter status failed", error);
  }
});
</script>
<template>
  <NuxtLayout name="account">
    <div>
      <AccountPageHeader
        class="mb-14"
        :title="$t('account.overview.header')"
        :subtitle="$t('account.overview.subHeader')"
      />

      <div class="mb-10">
        <AccountSectionHeader
          class="mb-4"
          :title="$t('account.overview.personalDataSectionHeader')"
        />
        <AccountPersonalDataSection
          :customer-name="user?.firstName + ' ' + user?.lastName"
          :customer-email="user?.email || ''"
        />
      </div>

      <div
        v-if="newsletterAvailable"
        class="mb-10"
        data-testid="account-newsletter-section"
      >
        <AccountSectionHeader
          class="mb-4"
          :title="$t('account.overview.newsletter.subscriptionSectionHeader')"
        />
        <AccountNewsletterSection
          v-model="newsletter"
          :disabled="confirmationNeeded || newsletterDisabled"
          :confirmation-needed="confirmationNeeded"
          @change="handleNewsletterChange"
        />
      </div>

      <div class="block md:flex gap-10 mb-10">
        <div class="flex-1 mb-10">
          <AccountSectionHeader
            class="mb-4"
            :title="$t('account.overview.defaultBillingAddressSectionHeader')"
          />
          <AccountAddressDataSection
            v-if="user?.defaultBillingAddress"
            :address="user.defaultBillingAddress"
          />
        </div>

        <div class="flex-1 mb-10">
          <AccountSectionHeader
            class="mb-4"
            :title="$t('account.overview.defaultShippingAddressSectionHeader')"
          />
          <AccountAddressDataSection
            v-if="user?.defaultShippingAddress"
            :address="user.defaultShippingAddress"
          />
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>
