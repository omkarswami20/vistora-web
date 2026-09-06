<template>
  <v-dialog :model-value="true" persistent max-width="380">
    <v-card class="lock-modal-card text-center pa-6">
      <v-avatar color="surface-variant" rounded="lg" size="44" class="mx-auto mb-3">
        <v-icon icon="mdi-lock-outline" color="primary" size="22" />
      </v-avatar>

      <h2 class="lock-title">Session Suspended</h2>
      <p class="lock-subtitle">
        Tab visibility changed. Enter your 4-digit MPIN to restore screen access.
      </p>

      <form @submit.prevent="handleUnlock" class="lock-form">
        <PinInput
          v-model="mpin"
          :length="4"
          autofocus
          :disabled="unlockMpinMutation.isPending.value"
        />

        <ErrorMessage :message="errorMessage" />

        <AppButton
          type="submit"
          :loading="unlockMpinMutation.isPending.value"
          :disabled="mpin.length !== 4"
          text="Unlock Session"
        />
      </form>

      <v-btn
        variant="plain"
        size="x-small"
        color="secondary"
        class="text-none mt-3"
        @click="handleLogout"
      >
        Sign out completely
      </v-btn>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthMutations } from '../composables/useAuthMutations';
import PinInput from './common/PinInput.vue';
import AppButton from './common/AppButton.vue';
import ErrorMessage from './common/ErrorMessage.vue';
import { getApiErrorMessage, isServerRejected } from '../utils/apiError';

const mpin = ref('');
const errorMessage = ref('');
const { unlockMpinMutation, logoutMutation } = useAuthMutations();

async function handleUnlock() {
  if (mpin.value.length !== 4) {
    errorMessage.value = 'Please enter your 4-digit MPIN';
    return;
  }

  errorMessage.value = '';
  try {
    await unlockMpinMutation.mutateAsync(mpin.value ?? '');
    mpin.value = '';
  } catch (err: unknown) {
    if (isServerRejected(err)) {
      mpin.value = '';
    }
    errorMessage.value = getApiErrorMessage(err, 'Invalid security MPIN');
  }
}

function handleLogout() {
  logoutMutation.mutate();
}
</script>

<style scoped>
.lock-modal-card {
  border-radius: var(--theme-radius-lg) !important;
  border: 1px solid var(--theme-border) !important;
  box-shadow: var(--theme-shadow-modal) !important;
}

.lock-title {
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--theme-text-primary);
  margin: 0;
}

.lock-subtitle {
  font-size: 0.8125rem;
  color: var(--theme-text-secondary);
  margin-top: 0.375rem;
  margin-bottom: 1.25rem;
}

.lock-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
</style>
