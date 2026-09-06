<template>
  <div class="pin-input-container">
    <label v-if="Boolean(label)" class="pin-label">
      {{ label }}
    </label>

    <v-otp-input
      :model-value="modelValue ?? ''"
      :length="length ?? 4"
      :type="type ?? 'password'"
      :autofocus="Boolean(autofocus)"
      :error="Boolean(error)"
      variant="outlined"
      class="pin-otp-field"
      @update:model-value="(val) => emit('update:modelValue', val)"
    />

    <p v-if="Boolean(error)" class="pin-error-text">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue?: string | null;
    length?: number;
    label?: string;
    autofocus?: boolean;
    error?: string | null;
    type?: 'password' | 'number' | 'text';
  }>(),
  {
    modelValue: '',
    length: 4,
    label: '',
    autofocus: false,
    error: '',
    type: 'password',
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();
</script>

<style scoped>
.pin-input-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.pin-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--theme-text-secondary);
  margin-bottom: 0.5rem;
}

.pin-otp-field {
  max-width: 320px;
}

:deep(.v-otp-input__field) {
  border-radius: var(--theme-radius-sm) !important;
  font-weight: 700;
  font-size: 1.25rem;
}

.pin-error-text {
  font-size: 0.75rem;
  color: var(--theme-error);
  margin-top: 0.375rem;
  font-weight: 500;
}
</style>
