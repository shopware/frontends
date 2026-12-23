<script setup lang="ts">
import type { MaybeRef } from "vue";

type AccountType = "private" | "business";

const model = defineModel<AccountType>({
  required: true,
});

const { id = "", errorMessage = undefined } = defineProps<{
  id?: string;
  errorMessage?: MaybeRef<string>;
}>();

const { t } = useI18n();

const accountTypeOptions = [
  {
    label: t("form.accountType.private"),
    value: "private" as AccountType,
  },
  {
    label: t("form.accountType.business"),
    value: "business" as AccountType,
  },
];
</script>
<template>
  <FormDropdownField
    :id="id"
    v-model="model"
    :label="$t('form.accountType.title')"
    :options="accountTypeOptions"
    :errorMessage="errorMessage"
  />
</template>
