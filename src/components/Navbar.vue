<template>
  <header class="bg-white/80 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-40">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <!-- Premium Brand Logo -->
      <router-link to="/" class="flex items-center gap-2.5 group">
        <div class="w-8 h-8 rounded-lg bg-zinc-950 flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 7l9 12 9-12" />
            <path d="M7 7l5 7 5-7" stroke-width="2" opacity="0.6" />
          </svg>
        </div>
        <span class="font-bold text-lg tracking-tight text-zinc-950">VISTORA</span>
      </router-link>

      <!-- Navigation Actions -->
      <div class="flex items-center gap-3">
        <template v-if="authStore.isAuthenticated">
          <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-100/80 border border-zinc-200/60 text-xs">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20"></span>
            <span class="font-medium text-zinc-800">{{ authStore.user?.name ?? 'User' }}</span>
            <span class="text-zinc-400 font-mono">/</span>
            <span class="font-semibold text-zinc-500 uppercase tracking-wider">{{ authStore.user?.role ?? 'GUEST' }}</span>
          </div>

          <button
            @click="authStore.lockTab()"
            class="text-xs font-medium text-zinc-600 hover:text-zinc-900 border border-zinc-200 hover:border-zinc-300 bg-white px-3 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            title="Lock active session"
          >
            <svg class="w-3.5 h-3.5 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span>Lock</span>
          </button>

          <button
            @click="logoutMutation.mutate()"
            :disabled="logoutMutation.isPending.value"
            class="text-xs font-medium text-zinc-600 hover:text-red-600 hover:bg-red-50/50 border border-transparent hover:border-red-100 px-3 py-2 rounded-lg transition-all cursor-pointer"
          >
            {{ logoutMutation.isPending.value ? 'Exiting...' : 'Sign out' }}
          </button>
        </template>

        <template v-else>
          <router-link
            to="/login"
            class="text-sm font-medium text-zinc-600 hover:text-zinc-900 px-3 py-2 rounded-lg transition"
          >
            Log in
          </router-link>
          <router-link
            to="/register"
            class="text-sm font-medium bg-zinc-950 hover:bg-zinc-800 text-white rounded-lg px-4 py-2 transition shadow-xs"
          >
            Get Started
          </router-link>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth.store';
import { useAuthMutations } from '../composables/useAuthMutations';

const authStore = useAuthStore();
const { logoutMutation } = useAuthMutations();
</script>
