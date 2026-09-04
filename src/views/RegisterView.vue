<template>
  <AuthCard
    title="Create your account"
    subtitle="Join Vistora to browse stays or list your properties."
  >
    <template #icon>
      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <line x1="19" y1="8" x2="19" y2="14" />
        <line x1="22" y1="11" x2="16" y2="11" />
      </svg>
    </template>

    <form @submit.prevent="handleRegister" class="space-y-4">
      <AppInput
        v-model="form.name"
        label="Legal Full Name"
        type="text"
        placeholder="Johnathan Davis"
        required
      />

      <AppInput
        v-model="form.email"
        label="Email Address"
        type="email"
        placeholder="name@domain.com"
        required
      />

      <AppInput
        v-model="form.mobile"
        label="Mobile Number"
        prefix="+91"
        type="tel"
        placeholder="9876543210"
        :maxlength="10"
        required
      />

      <div>
        <label class="block text-xs font-medium text-zinc-700 mb-2">Account Type</label>
        <div class="grid grid-cols-2 gap-3">
          <label
            :class="[
              'flex flex-col p-3.5 border rounded-xl cursor-pointer transition-all',
              form.role === 'GUEST' ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs' : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
            ]"
          >
            <input type="radio" value="GUEST" v-model="form.role" class="sr-only" />
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-xs font-semibold">Guest</span>
              <svg class="w-4 h-4 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>
            <span class="text-[11px] opacity-70 leading-tight">Explore & book stays</span>
          </label>

          <label
            :class="[
              'flex flex-col p-3.5 border rounded-xl cursor-pointer transition-all',
              form.role === 'HOST' ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs' : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
            ]"
          >
            <input type="radio" value="HOST" v-model="form.role" class="sr-only" />
            <div class="flex items-center justify-between mb-1.5">
              <span class="text-xs font-semibold">Host</span>
              <svg class="w-4 h-4 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <span class="text-[11px] opacity-70 leading-tight">List & manage stays</span>
          </label>
        </div>
      </div>

      <ErrorMessage :message="errorMsg" />

      <AppButton
        type="submit"
        :loading="registerMutation.isPending.value"
        text="Complete Registration"
      />
    </form>

    <template #footer>
      <p class="text-xs text-zinc-500">
        Already have an account?
        <router-link to="/login" class="text-zinc-900 font-semibold hover:underline">
          Log in
        </router-link>
      </p>
    </template>
  </AuthCard>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useAuthMutations } from '../composables/useAuthMutations';
import AuthCard from '../components/common/AuthCard.vue';
import AppInput from '../components/common/AppInput.vue';
import AppButton from '../components/common/AppButton.vue';
import ErrorMessage from '../components/common/ErrorMessage.vue';

const form = reactive({
  name: '',
  email: '',
  mobile: '',
  role: 'GUEST' as 'GUEST' | 'HOST',
});

const errorMsg = ref('');
const { registerMutation } = useAuthMutations();

async function handleRegister() {
  errorMsg.value = '';
  try {
    await registerMutation.mutateAsync({
      name: form?.name ?? '',
      email: form?.email ?? '',
      mobile: form?.mobile ?? '',
      role: form?.role ?? 'GUEST',
    });
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.message ?? 'Registration failed';
  }
}
</script>
