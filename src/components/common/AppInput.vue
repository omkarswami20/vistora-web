<template>
  <div class="app-input-wrapper">
    <label v-if="Boolean(label)" class="app-input-label">
      {{ label }}
      <span v-if="Boolean(required)" class="text-error">*</span>
    </label>

    <v-text-field
      :model-value="modelValue ?? ''"
      :type="type ?? 'text'"
      :placeholder="placeholder ?? ''"
      :prefix="prefix"
      :maxlength="maxlength"
      :required="Boolean(required)"
      :autofocus="Boolean(autofocus)"
      :error-messages="error ? [error] : []"
      variant="outlined"
      density="comfortable"
      rounded="lg"
      color="primary"
      class="app-text-field"
      @update:model-value="(val) => emit('update:modelValue', val)"
    >
      <template #prepend-inner v-if="$slots['prepend-inner']">
        <slot name="prepend-inner" />
      </template>
      <template #append-inner v-if="$slots['append-inner']">
        <slot name="append-inner" />
      </template>
    </v-text-field>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue?: string | number | null;
    label?: string;
    prefix?: string;
    type?: string;
    placeholder?: string;
    maxlength?: number;
    required?: boolean;
    autofocus?: boolean;
    error?: string | null;
  }>(),
  {
    modelValue: '',
    label: '',
    prefix: '',
    type: 'text',
    placeholder: '',
    required: false,
    autofocus: false,
    error: '',
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();
</script>

<style scoped>
.app-input-wrapper {
  width: 100%;
}

.app-input-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--theme-text-primary);
  margin-bottom: 0.375rem;
}

.text-error {
  color: var(--theme-error);
  font-weight: 700;
}

:deep(.v-field) {
  border-radius: var(--theme-radius-md) !important;
  background-color: var(--theme-surface) !important;
  transition: all 0.2s ease !important;
  box-shadow: var(--theme-shadow-xs) !important;
}

:deep(.v-field--focused) {
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14) !important;
}

:deep(.v-field__outline) {
  color: var(--theme-border) !important;
}

:deep(.v-field--focused .v-field__outline) {
  color: var(--theme-primary) !important;
}
</style>
