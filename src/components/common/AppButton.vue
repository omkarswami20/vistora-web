<template>
  <v-btn
    :type="type ?? 'button'"
    :disabled="Boolean(disabled)"
    :loading="Boolean(loading)"
    :variant="buttonVariant"
    :block="block"
    :size="size"
    :class="['app-btn', `app-btn-${variant}`, 'font-weight-semibold', 'text-none']"
    @click="(e: MouseEvent) => $emit('click', e)"
  >
    <template #prepend v-if="$slots.prepend">
      <slot name="prepend" />
    </template>

    <slot>
      <span>{{ text ?? 'Submit' }}</span>
    </slot>

    <template #append v-if="$slots.append">
      <slot name="append" />
    </template>
  </v-btn>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    type?: 'button' | 'submit' | 'reset';
    loading?: boolean;
    disabled?: boolean;
    text?: string;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    block?: boolean;
    size?: 'small' | 'default' | 'large';
  }>(),
  {
    type: 'button',
    loading: false,
    disabled: false,
    text: '',
    variant: 'primary',
    block: true,
    size: 'default',
  }
);

defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();

const buttonVariant = computed(() => {
  switch (props.variant) {
    case 'secondary':
      return 'outlined' as const;
    case 'ghost':
      return 'text' as const;
    case 'danger':
    case 'primary':
    default:
      return 'flat' as const;
  }
});
</script>

<style scoped>
.app-btn {
  letter-spacing: -0.01em;
  border-radius: var(--theme-radius-md) !important;
  font-size: 0.875rem !important;
  padding: 0.65rem 1.25rem !important;
  height: auto !important;
  min-height: 42px !important;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
}

/* Primary Variant (Modern Gradient + Subtle Glow) */
.app-btn-primary {
  background: var(--theme-gradient-primary) !important;
  color: #ffffff !important;
  box-shadow: var(--theme-shadow-btn-primary) !important;
}

.app-btn-primary:hover:not(:disabled) {
  background: var(--theme-gradient-primary-hover) !important;
  transform: translateY(-1px);
  box-shadow: 0 6px 20px 0 rgba(79, 70, 229, 0.42) !important;
}

.app-btn-primary:active:not(:disabled) {
  transform: translateY(0);
}

/* Secondary Variant */
.app-btn-secondary {
  background-color: var(--theme-surface) !important;
  color: var(--theme-text-primary) !important;
  border: 1px solid var(--theme-border) !important;
  box-shadow: var(--theme-shadow-xs) !important;
}

.app-btn-secondary:hover:not(:disabled) {
  background-color: var(--theme-surface-subtle) !important;
  border-color: var(--theme-border-focus) !important;
  transform: translateY(-1px);
}

/* Danger Variant */
.app-btn-danger {
  background: var(--theme-gradient-danger) !important;
  color: #ffffff !important;
  box-shadow: 0 4px 14px 0 rgba(244, 63, 94, 0.3) !important;
}

.app-btn-danger:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px 0 rgba(244, 63, 94, 0.4) !important;
}

/* Ghost Variant */
.app-btn-ghost {
  color: var(--theme-text-secondary) !important;
}

.app-btn-ghost:hover:not(:disabled) {
  background-color: var(--theme-surface-subtle) !important;
  color: var(--theme-text-primary) !important;
}

.app-btn:disabled {
  opacity: 0.55 !important;
  transform: none !important;
  box-shadow: none !important;
}
</style>
