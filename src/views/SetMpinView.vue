<template>
  <AuthCard
    title="Configure 4-Digit MPIN"
    subtitle="Your MPIN replaces passwords for rapid, secure authorization across sessions."
    center
  >
    <template #icon>
      <v-icon icon="mdi-numeric-4-box-multiple-outline" color="white" size="22" />
    </template>

    <form @submit.prevent="handleSetMpin" class="auth-form">
      <PinInput
        v-model="mpin"
        label="Create New PIN"
        :length="4"
        autofocus
        :disabled="setMpinMutation.isPending.value"
      />

      <PinInput
        v-model="confirmMpin"
        label="Confirm PIN"
        :length="4"
        :disabled="setMpinMutation.isPending.value"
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
import { getApiErrorMessage, isServerRejected } from '../utils/apiError';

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
  } catch (err: unknown) {
    if (isServerRejected(err)) {
      mpin.value = '';
      confirmMpin.value = '';
    }
    errorMsg.value = getApiErrorMessage(err, 'Failed to configure MPIN');
  }
}
</script>

<style scoped>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  margin-top: 0.5rem;
}
</style>
