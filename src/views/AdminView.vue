<template>
  <div class="app-container">
    <DashboardHeader
      title="Platform Administration"
      badge-text="Super Admin"
      badge-color="error"
      subtitle="Root control center for system audits, user suspension, and property moderation."
      :show-lock="false"
    />

    <!-- Admin System Overview -->
    <v-row class="mt-6" dense>
      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="System Status"
          value="Operational"
          icon="mdi-check-circle-outline"
          icon-color="success"
        />
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Admin Mobile"
          :value="`+91 ${authStore.user?.mobile ?? '9000000000'}`"
          icon="mdi-phone-outline"
          icon-color="info"
          mono
        />
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Auth Policy"
          value="OTP-Only (No MPIN)"
          icon="mdi-shield-key-outline"
          icon-color="primary"
        />
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Audit Logging"
          value="Active"
          icon="mdi-clipboard-text-outline"
          icon-color="warning"
        />
      </v-col>
    </v-row>

    <!-- Admin Moderation Placeholder -->
    <v-card class="mt-8 text-center pa-8 placeholder-card" border>
      <div class="placeholder-icon-badge mx-auto mb-3">
        <v-icon icon="mdi-shield-check" color="primary" size="24" />
      </div>
      <h3 class="placeholder-title">Admin Controls Active</h3>
      <p class="placeholder-subtitle">
        You are authenticated with Super Admin privileges. Moderation tables and audit streams will appear here once Phase 11 is wired.
      </p>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth.store';
import DashboardHeader from '../components/common/DashboardHeader.vue';
import MetricCard from '../components/common/MetricCard.vue';

const authStore = useAuthStore();
</script>

<style scoped>
.placeholder-card {
  border-radius: var(--theme-radius-xl) !important;
  border: 1px solid rgba(226, 232, 240, 0.8) !important;
  background-color: var(--theme-surface) !important;
  box-shadow: var(--theme-shadow-sm) !important;
}

.placeholder-icon-badge {
  width: 48px;
  height: 48px;
  border-radius: var(--theme-radius-md);
  background-color: rgba(79, 70, 229, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--theme-text-primary);
  margin: 0;
}

.placeholder-subtitle {
  font-size: 0.85rem;
  color: var(--theme-text-secondary);
  margin-top: 0.35rem;
  max-width: 440px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.45;
}
</style>
