<template>
  <div class="app-container">
    <DashboardHeader
      title="Host Management Console"
      badge-text="Host Portal"
      badge-color="primary"
      :subtitle="`Welcome back, ${authStore.user?.name ?? 'Host'} — Manage your property listings, reservations, and payouts.`"
    />

    <!-- Host Metrics Grid -->
    <v-row class="mt-6" dense>
      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Active Listings"
          value="0"
          icon="mdi-home-outline"
          icon-color="primary"
        />
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Total Bookings"
          value="0"
          icon="mdi-calendar-check-outline"
          icon-color="info"
        />
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Estimated Revenue"
          value="₹0.00"
          icon="mdi-currency-inr"
          icon-color="success"
          mono
        />
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Registered Mobile"
          :value="`+91 ${authStore.user?.mobile ?? ''}`"
          icon="mdi-phone-outline"
          icon-color="warning"
          mono
        />
      </v-col>
    </v-row>

    <!-- Properties Scaffolding Placeholder -->
    <v-card class="mt-8 text-center pa-8 placeholder-card" border>
      <div class="placeholder-icon-badge mx-auto mb-3">
        <v-icon icon="mdi-home-plus-outline" color="primary" size="24" />
      </div>
      <h3 class="placeholder-title">No properties listed yet</h3>
      <p class="placeholder-subtitle">
        Your host account is verified. Once the backend properties module is connected, you can publish stays from here.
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
