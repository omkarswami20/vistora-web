<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-zinc-200 gap-4">
      <div>
        <div class="flex items-center gap-2.5">
          <h1 class="text-2xl font-bold tracking-tight text-zinc-950">Workspace Overview</h1>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Authenticated
          </span>
        </div>
        <p class="text-xs text-zinc-500 mt-1">
          Logged in as {{ authStore.user?.name ?? 'User' }} ({{ authStore.user?.email ?? 'N/A' }})
        </p>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          @click="authStore.lockTab()"
          class="flex items-center gap-2 bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-medium px-3.5 py-2 rounded-xl transition cursor-pointer shadow-xs"
        >
          <svg class="w-3.5 h-3.5 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span>Lock Screen</span>
        </button>

        <button
          @click="logoutMutation.mutate()"
          :disabled="logoutMutation.isPending.value"
          class="flex items-center gap-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium px-3.5 py-2 rounded-xl transition cursor-pointer shadow-xs"
        >
          <span>{{ logoutMutation.isPending.value ? 'Signing out...' : 'Sign out' }}</span>
        </button>
      </div>
    </div>

    <!-- Metrics / Account Info Grid -->
    <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Account Role</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-lg font-bold text-zinc-900">{{ authStore.user?.role ?? 'GUEST' }}</span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </span>
        </div>
      </div>

      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Registered Mobile</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-lg font-bold text-zinc-900 font-mono">+91 {{ authStore.user?.mobile ?? '0000000000' }}</span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </span>
        </div>
      </div>

      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Security Layer</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-sm font-bold text-zinc-900">OTP + 4-Digit MPIN</span>
          <span class="p-2 rounded-lg bg-emerald-50 text-emerald-700">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </span>
        </div>
      </div>

      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Session Status</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-sm font-bold text-zinc-900">15m JWT / 7d Refresh</span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" stroke-width="2" />
              <polyline points="12 6 12 12 16 14" stroke-width="2" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth.store';
import { useAuthMutations } from '../composables/useAuthMutations';

const authStore = useAuthStore();
const { logoutMutation } = useAuthMutations();
</script>
