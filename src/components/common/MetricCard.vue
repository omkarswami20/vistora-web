<template>
  <v-card class="metric-card" border>
    <div class="metric-header">
      <span class="metric-label">{{ title }}</span>
      <div
        class="metric-icon-badge"
        :style="{ backgroundColor: badgeBgColor }"
      >
        <v-icon :icon="icon" :color="iconColor || 'primary'" size="18" />
      </div>
    </div>
    <div class="metric-body">
      <span :class="['metric-value', { 'font-mono': mono }]">
        {{ value }}
      </span>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    title: string;
    value: string | number;
    icon: string;
    iconColor?: string;
    iconBgColor?: string;
    mono?: boolean;
  }>(),
  {
    iconColor: 'primary',
    iconBgColor: '',
    mono: false,
  }
);

const badgeBgColor = computed(() => {
  if (props.iconBgColor) return props.iconBgColor;
  if (props.iconColor === 'success') return 'rgba(16, 185, 129, 0.12)';
  if (props.iconColor === 'error') return 'rgba(244, 63, 94, 0.12)';
  if (props.iconColor === 'warning') return 'rgba(245, 158, 11, 0.12)';
  if (props.iconColor === 'info') return 'rgba(14, 165, 233, 0.12)';
  return 'rgba(79, 70, 229, 0.09)';
});
</script>

<style scoped>
.metric-card {
  padding: 1.35rem !important;
  border-radius: var(--theme-radius-lg) !important;
  background-color: var(--theme-surface) !important;
  border: 1px solid rgba(226, 232, 240, 0.8) !important;
  box-shadow: var(--theme-shadow-sm) !important;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.2s ease !important;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--theme-shadow-card-hover) !important;
}

.metric-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.85rem;
}

.metric-label {
  font-size: 0.725rem;
  font-weight: 700;
  color: var(--theme-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.metric-icon-badge {
  width: 36px;
  height: 36px;
  border-radius: var(--theme-radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
}

.metric-card:hover .metric-icon-badge {
  transform: scale(1.08);
}

.metric-body {
  display: flex;
  align-items: baseline;
}

.metric-value {
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--theme-text-primary);
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
</style>
