<template>
  <v-app-bar flat border class="app-navbar px-4" density="comfortable">
    <div class="navbar-container">
      <!-- Brand Logo -->
      <router-link to="/" class="brand-link">
        <div class="brand-icon">
          <v-icon icon="mdi-navigation-variant-outline" color="white" size="18" />
        </div>
        <span class="brand-name">
          VISTORA<span class="brand-dot">.</span>
        </span>
      </router-link>

      <v-spacer />

      <!-- Navigation Actions -->
      <div class="navbar-actions">
        <template v-if="authStore.isAuthenticated">
          <div class="user-pill">
            <span class="status-dot"></span>
            <span class="user-name">{{ authStore.user?.name ?? 'User' }}</span>
            <span class="user-divider">/</span>
            <span class="user-role">{{ authStore.user?.role ?? 'GUEST' }}</span>
          </div>

          <v-btn
            variant="outlined"
            size="small"
            rounded="lg"
            prepend-icon="mdi-lock-outline"
            class="text-none nav-secondary-btn"
            @click="authStore.lockTab()"
          >
            Lock
          </v-btn>

          <v-btn
            variant="text"
            color="error"
            size="small"
            rounded="lg"
            :loading="logoutMutation.isPending.value"
            class="text-none font-weight-medium"
            @click="logoutMutation.mutate()"
          >
            Sign out
          </v-btn>
        </template>

        <template v-else>
          <v-btn
            to="/login"
            variant="text"
            size="small"
            rounded="lg"
            class="text-none font-weight-medium text-slate-700"
          >
            Log in
          </v-btn>

          <v-btn
            to="/register"
            size="small"
            rounded="lg"
            class="text-none font-weight-medium nav-cta-btn"
          >
            Get Started
          </v-btn>
        </template>
      </div>
    </div>
  </v-app-bar>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth.store';
import { useAuthMutations } from '../composables/useAuthMutations';

const authStore = useAuthStore();
const { logoutMutation } = useAuthMutations();
</script>

<style scoped>
.app-navbar {
  background-color: rgba(255, 255, 255, 0.8) !important;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--theme-border) !important;
  position: sticky !important;
  top: 0;
  z-index: 50;
}

.navbar-container {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  gap: 0.625rem;
}

.brand-icon {
  width: 34px;
  height: 34px;
  border-radius: var(--theme-radius-sm);
  background: var(--theme-gradient-brand);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.28);
  transition: transform 0.2s ease;
}

.brand-link:hover .brand-icon {
  transform: scale(1.05);
}

.brand-name {
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: -0.03em;
  color: var(--theme-text-primary);
}

.brand-dot {
  color: var(--theme-primary);
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.75rem;
  border-radius: var(--theme-radius-full);
  background-color: var(--theme-surface-subtle);
  border: 1px solid var(--theme-border);
  font-size: 0.75rem;
  gap: 0.375rem;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--theme-success);
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
}

.user-name {
  color: var(--theme-text-primary);
  font-weight: 600;
}

.user-divider {
  color: var(--theme-text-muted);
}

.user-role {
  color: var(--theme-text-secondary);
  text-transform: uppercase;
  font-size: 0.65rem;
  letter-spacing: 0.06em;
  font-weight: 600;
}

.nav-secondary-btn {
  border-color: var(--theme-border) !important;
  color: var(--theme-text-secondary) !important;
}

.nav-secondary-btn:hover {
  background-color: var(--theme-surface-subtle) !important;
  color: var(--theme-text-primary) !important;
}

.nav-cta-btn {
  background: var(--theme-gradient-primary) !important;
  color: #ffffff !important;
  box-shadow: var(--theme-shadow-btn-primary) !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease !important;
}

.nav-cta-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(79, 70, 229, 0.4) !important;
}
</style>
