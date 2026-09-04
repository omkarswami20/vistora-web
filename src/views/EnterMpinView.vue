<template>
  <AuthCard
    title="Enter Security MPIN"
    subtitle="Verify your 4-digit security code to authorize this session."
    center
  >
    <template #icon>
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
      </svg>
    </template>

    <form @submit.prevent="handleVerifyMpin" class="mt-4 space-y-5">
      <PinInput
        v-model="mpin"
        :length="4"
        autofocus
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
        class="text-xs text-zinc-400 hover:text-zinc-600 transition"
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
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message ?? 'Invalid security MPIN';
  }
}
</script>
