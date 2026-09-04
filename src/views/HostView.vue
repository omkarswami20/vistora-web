<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <!-- Host Header -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-zinc-200 gap-4">
      <div>
        <div class="flex items-center gap-2.5">
          <h1 class="text-2xl font-bold tracking-tight text-zinc-950">Host Management Console</h1>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-900 text-white shadow-xs">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            Host Portal
          </span>
        </div>
        <p class="text-xs text-zinc-500 mt-1">
          Welcome back, {{ authStore.user?.name ?? 'Host' }} — Manage your property listings, reservations, and payouts.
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

    <!-- Host Metrics Grid -->
    <div class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Active Listings</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-xl font-bold text-zinc-900">0</span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </span>
        </div>
      </div>

      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Total Bookings</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-xl font-bold text-zinc-900">0</span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </span>
        </div>
      </div>

      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Estimated Revenue</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-xl font-bold text-zinc-900 font-mono">₹0.00</span>
          <span class="p-2 rounded-lg bg-emerald-50 text-emerald-700">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </span>
        </div>
      </div>

      <div class="p-5 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        <span class="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Registered Mobile</span>
        <div class="mt-2 flex items-center justify-between">
          <span class="text-sm font-bold text-zinc-900 font-mono">+91 {{ authStore.user?.mobile ?? '' }}</span>
          <span class="p-2 rounded-lg bg-zinc-100 text-zinc-600">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </span>
        </div>
      </div>
    </div>

    <!-- Properties Scaffolding Placeholder -->
    <div class="mt-8 p-8 bg-white rounded-2xl border border-zinc-200 text-center">
      <div class="w-12 h-12 rounded-2xl bg-zinc-100 border border-zinc-200 flex items-center justify-center mx-auto text-zinc-700 mb-3">
        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      </div>
      <h3 class="text-base font-bold text-zinc-900">No properties listed yet</h3>
      <p class="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
        Your host account is verified. Once the backend properties module is connected, you can publish stays from here.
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
