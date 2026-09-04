<template>
  <div class="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col font-sans antialiased selection:bg-zinc-900 selection:text-white">
    <Navbar />
    <main class="flex-1">
      <router-view />
    </main>

    <!-- Global Tab-Lock MPIN Overlay -->
    <TabLockModal v-if="authStore.isLocked" />
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from './stores/auth.store';
import { useTabLock } from './composables/useTabLock';
import Navbar from './components/Navbar.vue';
import TabLockModal from './components/TabLockModal.vue';

const authStore = useAuthStore();

// Attach tab-lock visibility event listener globally
useTabLock();
</script>
