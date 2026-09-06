<template>
  <div class="dashboard-header">
    <div>
      <div class="title-row">
        <h1 class="header-title">{{ title }}</h1>
        <div class="status-badge" :class="`badge-${badgeColor || 'success'}`">
          <span class="status-dot"></span>
          <span>{{ badgeText }}</span>
        </div>
      </div>
      <p v-if="subtitle" class="header-subtitle">
        {{ subtitle }}
      </p>
    </div>

    <div class="header-actions">
      <v-btn
        v-if="showLock"
        variant="outlined"
        size="small"
        rounded="lg"
        prepend-icon="mdi-lock-outline"
        class="text-none action-btn-secondary font-weight-medium"
        @click="authStore.lockTab()"
      >
        Lock Screen
      </v-btn>

      <v-btn
        size="small"
        rounded="lg"
        :loading="logoutMutation.isPending.value"
        class="text-none action-btn-logout font-weight-semibold"
        @click="logoutMutation.mutate()"
      >
        Sign out
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../../stores/auth.store';
import { useAuthMutations } from '../../composables/useAuthMutations';

withDefaults(
  defineProps<{
    title: string;
    badgeText: string;
    badgeColor?: string;
    subtitle?: string;
    showLock?: boolean;
  }>(),
  {
    badgeColor: 'success',
    subtitle: '',
    showLock: true,
  }
);

const authStore = useAuthStore();
const { logoutMutation } = useAuthMutations();
</script>

<style scoped>
.dashboard-header {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-bottom: 1.75rem;
  border-bottom: 1px solid var(--theme-border);
}

@media (min-width: 640px) {
  .dashboard-header {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.title-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.header-title {
  font-size: 1.65rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--theme-text-primary);
  margin: 0;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.625rem;
  border-radius: var(--theme-radius-full);
  font-size: 0.75rem;
  font-weight: 600;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.badge-success {
  background-color: var(--theme-success-bg);
  color: #059669;
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.badge-success .status-dot {
  background-color: var(--theme-success);
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.25);
}

.badge-error {
  background-color: var(--theme-error-bg);
  color: #e11d48;
  border: 1px solid rgba(244, 63, 94, 0.2);
}

.badge-error .status-dot {
  background-color: var(--theme-error);
  box-shadow: 0 0 0 2px rgba(244, 63, 94, 0.25);
}

.badge-primary {
  background-color: rgba(79, 70, 229, 0.08);
  color: var(--theme-primary);
  border: 1px solid rgba(79, 70, 229, 0.2);
}

.badge-primary .status-dot {
  background-color: var(--theme-primary);
  box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.25);
}

.header-subtitle {
  font-size: 0.85rem;
  color: var(--theme-text-secondary);
  margin-top: 0.35rem;
  margin-bottom: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}

.action-btn-secondary {
  border-color: var(--theme-border) !important;
  color: var(--theme-text-primary) !important;
  background-color: var(--theme-surface) !important;
}

.action-btn-secondary:hover {
  background-color: var(--theme-surface-subtle) !important;
}

.action-btn-logout {
  background: var(--theme-gradient-brand) !important;
  color: #ffffff !important;
  box-shadow: var(--theme-shadow-btn-primary) !important;
}

.action-btn-logout:hover {
  opacity: 0.95;
  transform: translateY(-1px);
}
</style>
