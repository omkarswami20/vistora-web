<template>
  <AuthCard
    :title="step === 'MOBILE' ? 'Sign in to Vistora' : 'Verify Mobile Number'"
    :subtitle="step === 'MOBILE' ? 'Enter your mobile number to access your account.' : `Enter the 6-digit security code sent to +91 ${mobile ?? ''}.`"
  >
    <!-- Step 1: Mobile Input -->
    <form v-if="step === 'MOBILE'" @submit.prevent="handleRequestOtp" class="auth-form">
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
    <form v-else @submit.prevent="handleVerifyOtp" class="auth-form">
      <div class="otp-container">
        <PinInput
          v-model="otp"
          label="6-Digit Security Code"
          :length="6"
          autofocus
          :disabled="verifyOtpMutation.isPending.value"
        />
      </div>

      <ErrorMessage :message="errorMsg" />

      <AppButton
        type="submit"
        :loading="verifyOtpMutation.isPending.value"
        :disabled="!otp || otp.length < 5"
        text="Verify & Continue"
      />

      <div class="form-actions">
        <v-btn
          variant="plain"
          size="x-small"
          color="secondary"
          class="text-none px-0"
          @click="resetStep"
        >
          ← Edit mobile number
        </v-btn>

        <v-btn
          variant="plain"
          size="x-small"
          color="primary"
          class="text-none px-0 font-weight-medium"
          :disabled="requestOtpMutation.isPending.value"
          @click="handleResendOtp"
        >
          Resend code
        </v-btn>
      </div>
    </form>

    <template #footer>
      <div class="footer-text">
        <span>New to Vistora? </span>
        <router-link to="/register" class="link-bold">
          Create an account
        </router-link>
      </div>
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
import { getApiErrorMessage, isServerRejected } from '../utils/apiError';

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
  } catch (err: unknown) {
    errorMsg.value = getApiErrorMessage(err, 'Failed to dispatch verification code');
  }
}

async function handleResendOtp() {
  errorMsg.value = '';
  try {
    await requestOtpMutation.mutateAsync({ mobile: mobile.value });
  } catch (err: unknown) {
    errorMsg.value = getApiErrorMessage(err, 'Failed to resend verification code');
  }
}

async function handleVerifyOtp() {
  errorMsg.value = '';
  try {
    await verifyOtpMutation.mutateAsync({
      mobile: mobile.value ?? '',
      otp: otp.value ?? '',
    });
  } catch (err: unknown) {
    if (isServerRejected(err)) {
      otp.value = '';
    }
    errorMsg.value = getApiErrorMessage(err, 'Invalid authentication code');
  }
}
</script>

<style scoped>
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
}

.otp-container {
  display: flex;
  justify-content: center;
}

.form-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 0.25rem;
}

.footer-text {
  font-size: 0.8125rem;
  color: var(--theme-text-secondary);
}

.link-bold {
  color: var(--theme-text-primary);
  font-weight: 600;
  text-decoration: underline;
}
</style>
