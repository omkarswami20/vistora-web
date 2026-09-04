<template>
  <AuthCard
    :title="step === 'MOBILE' ? 'Sign in to Vistora' : 'Verify Mobile Number'"
    :subtitle="step === 'MOBILE' ? 'Enter your mobile number to access your account.' : `Enter the 6-digit security code sent to +91 ${mobile ?? ''}.`"
  >
    <!-- Step 1: Mobile Input -->
    <form v-if="step === 'MOBILE'" @submit.prevent="handleRequestOtp" class="space-y-4">
      <AppInput
        v-model="mobile"
        label="Mobile Number"
        prefix="+91"
        type="tel"
        placeholder="9811002201"
        :maxlength="10"
        required
      />

      <ErrorMessage :message="errorMsg" />

      <AppButton
        type="submit"
        :loading="requestOtpMutation.isPending.value"
        :disabled="mobile.length < 10"
        text="Continue with OTP"
      />
    </form>

    <!-- Step 2: OTP Input -->
    <form v-else @submit.prevent="handleVerifyOtp" class="space-y-5">
      <div class="px-1 text-center">
        <label class="block text-xs font-medium text-zinc-700 mb-2">6-Digit Security Code</label>
        <PinInput
          v-model="otp"
          :length="6"
          autofocus
        />
      </div>

      <ErrorMessage :message="errorMsg" />

      <AppButton
        type="submit"
        :loading="verifyOtpMutation.isPending.value"
        :disabled="!otp || otp.length < 5"
        text="Verify & Continue"
      />

      <div class="flex items-center justify-between text-xs pt-1 px-1">
        <button
          type="button"
          @click="resetStep"
          class="text-zinc-500 hover:text-zinc-900 cursor-pointer transition"
        >
          ← Edit mobile number
        </button>

        <button
          type="button"
          @click="handleResendOtp"
          :disabled="requestOtpMutation.isPending.value"
          class="text-zinc-600 hover:text-zinc-900 font-medium cursor-pointer transition disabled:opacity-50"
        >
          Resend code
        </button>
      </div>
    </form>

    <template #footer>
      <p class="text-xs text-zinc-500">
        New to Vistora?
        <router-link to="/register" class="text-zinc-900 font-semibold hover:underline">
          Create an account
        </router-link>
      </p>
    </template>
  </AuthCard>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthMutations } from '../composables/useAuthMutations';
import AuthCard from '../components/common/AuthCard.vue';
import AppInput from '../components/common/AppInput.vue';
import PinInput from '../components/common/PinInput.vue';
import AppButton from '../components/common/AppButton.vue';
import ErrorMessage from '../components/common/ErrorMessage.vue';

const mobile = ref('');
const otp = ref('');
const step = ref<'MOBILE' | 'OTP'>('MOBILE');
const errorMsg = ref('');

const { requestOtpMutation, verifyOtpMutation } = useAuthMutations();

function resetStep() {
  step.value = 'MOBILE';
  otp.value = '';
  errorMsg.value = '';
}

async function handleRequestOtp() {
  errorMsg.value = '';
  try {
    await requestOtpMutation.mutateAsync({ mobile: mobile.value });
    otp.value = '';
    step.value = 'OTP';
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message ?? 'Failed to dispatch verification code';
  }
}

async function handleResendOtp() {
  errorMsg.value = '';
  try {
    await requestOtpMutation.mutateAsync({ mobile: mobile.value });
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message ?? 'Failed to resend verification code';
  }
}

async function handleVerifyOtp() {
  errorMsg.value = '';
  try {
    await verifyOtpMutation.mutateAsync({
      mobile: mobile.value ?? '',
      otp: otp.value ?? '',
    });
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message ?? 'Invalid authentication code';
  }
}
</script>
