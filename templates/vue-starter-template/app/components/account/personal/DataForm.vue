<script setup lang="ts">
const AccountType = {
  private: "private",
  business: "business",
} as const;

type AccountTypeValue = (typeof AccountType)[keyof typeof AccountType];

const state = defineModel<{
  firstName: string;
  lastName: string;
  salutationId: string;
  title: string;
  accountType: AccountTypeValue;
  company: string;
  vatIds: string;
}>({
  required: true,
});

const emit = defineEmits<{
  submit: [];
}>();

const { validation: $v = undefined } = defineProps<{
  // TODO: Replace this with the concrete Vuelidate validation type.
  validation?: any;
}>();

const handleSubmit = () => {
  emit("submit");
};
</script>
<template>
  <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <div class="w-[240px]">
      <FormSalutationSelect
        v-model="state.salutationId"
        :errorMessage="$v?.salutationId?.$errors[0]"
      />
    </div>
    <div class="w-[240px]">
      <FormAccountTypeSelect
        v-model="state.accountType"
        :errorMessage="$v?.accountType?.$errors[0]"
      />
    </div>
    <div class="flex-col md:flex-row flex gap-2">
      <FormInputField
        class="w-full"
        id="firstName"
        data-testid="account-personal-data-firstname-input"
        v-model="state.firstName"
        :label="$t('account.profile.form.firstName')"
        :errorMessage="$v?.firstName?.$errors[0]"
      />
      <FormInputField
        class="w-full"
        id="lastName"
        data-testid="account-personal-data-lastname-input"
        v-model="state.lastName"
        :label="$t('account.profile.form.lastName')"
        :errorMessage="$v?.lastName?.$errors[0]"
      />
    </div>

    <div
      class="flex-col md:flex-row flex gap-2"
      v-if="state.accountType === AccountType.business"
    >
      <FormInputField
        class="w-full"
        v-model="state.company"
        :label="$t('account.profile.form.company')"
        :errorMessage="$v?.company?.$errors[0]"
      />
      <FormInputField
        class="w-full"
        v-model="state.vatIds"
        :label="$t('account.profile.form.vatIds')"
        :errorMessage="$v?.vatIds?.$errors[0]"
      />
    </div>
    <FormBaseButton
      type="submit"
      data-testid="account-personal-data-submit-button"
    >
      {{ $t("account.profile.form.buttonSubmit") }}
    </FormBaseButton>
  </form>
</template>
