<template>
  <AuthCard
    title="Enter Security MPIN"
    subtitle="Verify your 4-digit security code to authorize this session."
    center
  >
    <template #icon>
      <v-icon icon="mdi-shield-lock-outline" color="white" size="22" />
    </template>

    <form @submit.prevent="handleVerifyMpin" class="auth-form">
      <PinInput
        v-model="mpin"
        :length="4"
        autofocus
        :disabled="verifyMpinMutation.isPending.value"
      />

      <ErrorMessage :message="errorMsg" />

      <AppButton
        type="submit"
        :loading="verifyMpinMutation.isPending.value"
        :disabled="mpin.length !== 4"
        text="Authorize Session"
      />
    </form>

    <template #footer>
      <router-link
        to="/login"
        class="cancel-link"
      >
        Cancel and return to sign in
      </router-link>
    </template>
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
const { verifyMpinMutation } = useAuthMutations();

const mpin = ref('');
const errorMsg = ref('');

// Guard if user arrives directly without completing OTP
if (!authStore?.pendingMobile || !authStore?.pendingOtpTicket) {
  router.replace('/login');
}

async function handleVerifyMpin() {
  errorMsg.value = '';
  try {
    await verifyMpinMutation.mutateAsync({
      mobile: authStore?.pendingMobile ?? '',
      otpTicket: authStore?.pendingOtpTicket ?? '',
      mpin: mpin.value ?? '',
    });
  } catch (err: unknown) {
    if (isServerRejected(err)) {
      mpin.value = '';
    }
    errorMsg.value = getApiErrorMessage(err, 'Invalid security MPIN');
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

.cancel-link {
  font-size: 0.75rem;
  color: var(--theme-text-secondary);
  transition: color 0.15s ease;
}

.cancel-link:hover {
  color: var(--theme-text-primary);
}
</style>
