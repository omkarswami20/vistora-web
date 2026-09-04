<template>
  <AuthCard
    title="Configure 4-Digit MPIN"
    subtitle="Your MPIN replaces passwords for rapid, secure authorization across sessions."
    center
  >
    <template #icon>
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    </template>

    <form @submit.prevent="handleSetMpin" class="mt-4 space-y-5">
      <PinInput
        v-model="mpin"
        label="Create New PIN"
        :length="4"
        autofocus
      />

      <PinInput
        v-model="confirmMpin"
        label="Confirm PIN"
        :length="4"
      />

      <ErrorMessage :message="errorMsg" />

      <AppButton
        type="submit"
        :loading="setMpinMutation.isPending.value"
        :disabled="mpin.length !== 4 || confirmMpin.length !== 4"
        text="Save & Enter Dashboard"
      />
    </form>
  </AuthCard>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.store';
import { useAuthMutations } from '../composables/useAuthMutations';
import AuthCard from '../components/common/AuthCard.vue';
import PinInput from '../components/common/PinInput.vue';
import AppButton from '../components/common/AppButton.vue';
import ErrorMessage from '../components/common/ErrorMessage.vue';

const router = useRouter();
const authStore = useAuthStore();
const { setMpinMutation } = useAuthMutations();

const mpin = ref('');
const confirmMpin = ref('');
const errorMsg = ref('');

// Guard if user arrives directly without completing OTP
if (!authStore?.pendingMobile || !authStore?.pendingOtpTicket) {
  router.replace('/login');
}

async function handleSetMpin() {
  if (mpin.value !== confirmMpin.value) {
    errorMsg.value = 'PINs do not match. Please verify.';
    return;
  }

  errorMsg.value = '';
  try {
    await setMpinMutation.mutateAsync({
      mobile: authStore?.pendingMobile ?? '',
      otpTicket: authStore?.pendingOtpTicket ?? '',
      mpin: mpin.value ?? '',
    });
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message ?? 'Failed to configure MPIN';
  }
}
</script>
