<template>
  <div class="auth-wrapper">
    <v-card class="auth-card" max-width="450" width="100%">
      <!-- Card Header -->
      <div :class="['auth-header', { 'text-center': Boolean(center) }]">
        <div
          class="auth-icon-badge mb-4"
          :class="{ 'mx-auto': Boolean(center) }"
        >
          <slot name="icon">
            <v-icon icon="mdi-shield-key-outline" color="white" size="22" />
          </slot>
        </div>

        <h1 class="auth-title">
          {{ title ?? '' }}
        </h1>
        <p v-if="Boolean(subtitle)" class="auth-subtitle" :class="{ 'mx-auto': Boolean(center) }">
          {{ subtitle ?? '' }}
        </p>
      </div>

      <!-- Card Body Slot -->
      <div class="auth-body">
        <slot />
      </div>

      <!-- Card Footer Slot -->
      <div v-if="$slots.footer" class="auth-footer">
        <slot name="footer" />
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    center?: boolean;
  }>(),
  {
    title: '',
    subtitle: '',
    center: false,
  }
);
</script>

<style scoped>
.auth-wrapper {
  min-height: calc(100vh - 64px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.25rem;
}

.auth-card {
  background-color: var(--theme-surface) !important;
  border: 1px solid rgba(226, 232, 240, 0.8) !important;
  border-radius: var(--theme-radius-xl) !important;
  box-shadow: var(--theme-shadow-card) !important;
  padding: 2.25rem !important;
  position: relative;
  overflow: hidden;
}

.auth-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--theme-gradient-brand);
}

.auth-header {
  margin-bottom: 1.75rem;
}

.auth-icon-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: var(--theme-radius-md);
  background: var(--theme-gradient-brand);
  box-shadow: 0 8px 18px rgba(79, 70, 229, 0.28);
}

.auth-title {
  font-size: 1.45rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--theme-text-primary);
  margin: 0;
  line-height: 1.25;
}

.auth-subtitle {
  font-size: 0.85rem;
  color: var(--theme-text-secondary);
  margin-top: 0.45rem;
  margin-bottom: 0;
  max-width: 340px;
  line-height: 1.45;
}

.auth-body {
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
}

.auth-footer {
  margin-top: 1.75rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--theme-border-light);
  text-align: center;
  font-size: 0.825rem;
  color: var(--theme-text-secondary);
}
</style>
