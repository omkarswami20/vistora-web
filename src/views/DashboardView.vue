<template>
  <div class="app-container">
    <DashboardHeader
      title="Workspace Overview"
      badge-text="Authenticated"
      badge-color="success"
      :subtitle="`Logged in as ${authStore.user?.name ?? 'User'} (${authStore.user?.email ?? 'N/A'})`"
    />

    <!-- Metrics / Account Info Grid -->
    <v-row class="mt-6" dense>
      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Account Role"
          :value="authStore.user?.role ?? 'GUEST'"
          icon="mdi-account-circle-outline"
          icon-color="primary"
        />
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Registered Mobile"
          :value="`+91 ${authStore.user?.mobile ?? '0000000000'}`"
          icon="mdi-phone-outline"
          icon-color="info"
          mono
        />
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Security Layer"
          value="OTP + 4-Digit MPIN"
          icon="mdi-shield-check-outline"
          icon-color="success"
        />
      </v-col>

      <v-col cols="12" sm="6" lg="3">
        <MetricCard
          title="Session Status"
          value="15m JWT / 7d Refresh"
          icon="mdi-clock-outline"
          icon-color="warning"
        />
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth.store';
import DashboardHeader from '../components/common/DashboardHeader.vue';
import MetricCard from '../components/common/MetricCard.vue';

const authStore = useAuthStore();
</script>
