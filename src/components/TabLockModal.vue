<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 backdrop-blur-md p-4">
    <div class="w-full max-w-sm rounded-2xl bg-white p-7 text-center shadow-2xl border border-zinc-200">
      <div class="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-900 mb-3.5">
        <svg class="w-5 h-5 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      </div>

      <h2 class="text-base font-bold text-zinc-900 tracking-tight">Session Suspended</h2>
      <p class="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
        Tab visibility changed. Enter your 4-digit MPIN to restore screen access.
      </p>

      <form @submit.prevent="handleUnlock" class="mt-6 space-y-4">
        <PinInput
          v-model="mpin"
          :length="4"
          autofocus
        />

        <ErrorMessage :message="errorMessage" />

        <AppButton
          type="submit"
          :loading="unlockMpinMutation.isPending.value"
          :disabled="mpin.length !== 4"
          text="Unlock Session"
        />
      </form>

      <button
        type="button"
        @click="handleLogout"
        class="mt-4 text-[11px] text-zinc-400 hover:text-red-600 underline cursor-pointer transition"
      >
        Sign out completely
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAuthMutations } from '../composables/useAuthMutations';
import PinInput from './common/PinInput.vue';
import AppButton from './common/AppButton.vue';
import ErrorMessage from './common/ErrorMessage.vue';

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
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message ?? 'Invalid security MPIN';
  }
}

function handleLogout() {
  logoutMutation.mutate();
}
</script>
