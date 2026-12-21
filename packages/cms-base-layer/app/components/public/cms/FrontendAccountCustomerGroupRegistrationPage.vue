<script setup lang="ts">
import { ApiClientError } from "@shopware/api-client";

import {
  computed,
  createError,
  resolveComponent,
  useAsyncData,
  useSeoMeta,
  useShopwareContext,
} from "#imports";

import { sanitizeHtml } from "../../../helpers/cms/sanitizeHtml";

const props = defineProps<{
  navigationId: string;
}>();

const { apiClient } = useShopwareContext();

// The consuming app provides the form (vue-starter-template and vue-demo-store
// do, vue-blank does not). Nuxt turns this call into a direct import when the
// app has the component; otherwise it stays a name and nothing is rendered.
const registrationForm = resolveComponent("AccountRegistrationForm");

const { data: registrationResponse, error } = await useAsyncData(
  `cmsNavigation${props.navigationId}`,
  async () => {
    try {
      const response = await apiClient.invoke(
        "getCustomerGroupRegistrationInfo get /customer-group-registration/config/{customerGroupId}",
        {
          pathParams: { customerGroupId: props.navigationId },
        },
      );
      return response.data;
    } catch (registrationError) {
      // 400: the id in the URL is not a valid UUID
      if (
        registrationError instanceof ApiClientError &&
        [400, 404].includes(registrationError.status)
      ) {
        throw createError({
          statusCode: 404,
          statusMessage: "Customer group registration not found",
        });
      }
      throw registrationError;
    }
  },
);

if (error.value) {
  throw error.value;
}

if (!registrationResponse.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "Customer group registration not found",
  });
}

const registrationIntroduction = computed(() =>
  sanitizeHtml(
    registrationResponse.value?.translated?.registrationIntroduction,
  ),
);

useSeoMeta({
  description: () =>
    registrationResponse.value?.translated?.registrationSeoMetaDescription ||
    undefined,
});
</script>

<template>
  <div class="container mx-auto bg-surface-surface flex flex-col mt-10">
    <h1
      class="mb-4 text-2xl font-extrabold leading-none tracking-tight text-surface-on-surface md:text-3xl lg:text-5xl text-center"
    >
      {{ registrationResponse?.translated.registrationTitle }}
    </h1>
    <div
      v-if="registrationResponse?.registrationActive"
      class="text-lg font-normal text-surface-on-surface-variant lg:text-xl"
    >
      <div
        v-if="registrationIntroduction"
        class="cms-element-text px-6 sm:px-4 mb-6"
        v-html="registrationIntroduction"
      />
      <component
        :is="registrationForm"
        v-if="typeof registrationForm !== 'string'"
        :customer-group-id="registrationResponse?.id"
        :company-only="
          registrationResponse?.translated?.registrationOnlyCompanyRegistration
        "
      />
    </div>
  </div>
</template>
