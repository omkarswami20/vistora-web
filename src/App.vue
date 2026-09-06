<template>
  <v-app class="app-root">
    <Navbar />
    <v-main>
      <router-view />
    </v-main>

    <!-- Global Tab-Lock MPIN Overlay -->
    <TabLockModal v-if="authStore.isLocked" />
  </v-app>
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

<style scoped>
.app-root {
  background-color: var(--theme-bg) !important;
  min-height: 100vh;
}
</style>
