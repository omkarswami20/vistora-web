<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <!-- Admin Header -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-zinc-200 gap-4">
      <div>
        <div class="flex items-center gap-2.5">
          <h1 class="text-2xl font-bold tracking-tight text-zinc-950">Platform Administration</h1>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            Super Admin
          </span>
        </div>
        <p class="text-xs text-zinc-500 mt-1">
          Root control center for system audits, user suspension, and property moderation.
        </p>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          @click="logoutMutation.mutate()"
          :disabled="logoutMutation.isPending.value"
          class="flex items-center gap-2 bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium px-3.5 py-2 rounded-xl transition cursor-pointer shadow-xs"
        >
          <span>{{ logoutMutation.isPending.value ? 'Signing out...' : 'Sign out' }}</span>
        </button>
      </div>
    </div>

    <!-- Admin System Overview -->
    <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">System Status</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-sm font-bold text-emerald-600 flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Operational
          </span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
        </div>
      </div>

      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Admin Mobile</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-sm font-bold text-zinc-900 font-mono">+91 {{ authStore.user?.mobile ?? '9000000000' }}</span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </span>
        </div>
      </div>

      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Auth Policy</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-sm font-bold text-zinc-900">OTP-Only (No MPIN)</span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </span>
        </div>
      </div>

      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Audit Logging</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-sm font-bold text-zinc-900">Active</span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </span>
        </div>
      </div>
    </div>

    <!-- Admin Moderation Placeholder -->
    <div class="mt-8 p-8 bg-white rounded-2xl border border-zinc-200 text-center">
      <div class="w-12 h-12 rounded-2xl bg-zinc-100 border border-zinc-200 flex items-center justify-center mx-auto text-zinc-700 mb-3">
        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      </div>
      <h3 class="text-base font-bold text-zinc-900">Admin Controls Active</h3>
      <p class="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
        You are authenticated with Super Admin privileges. Moderation tables and audit streams will appear here once Phase 11 is wired.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth.store';
import { useAuthMutations } from '../composables/useAuthMutations';

const authStore = useAuthStore();
const { logoutMutation } = useAuthMutations();
</script>
