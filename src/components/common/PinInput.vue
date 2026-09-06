<template>
  <div class="pin-input-container">
    <label v-if="Boolean(label)" class="pin-label">
      {{ label }}
    </label>

    <div class="pin-input-row">
      <v-otp-input
        :model-value="modelValue ?? ''"
        :length="length ?? 4"
        :type="isVisible ? 'text' : (type ?? 'password')"
        pattern="numeric"
        :autofocus="Boolean(autofocus)"
        :error="Boolean(error)"
        :disabled="Boolean(disabled)"
        variant="outlined"
        class="pin-otp-field"
        @update:model-value="handlePinUpdate"
      />

      <div class="pin-actions" aria-label="PIN input actions">
        <v-btn
          v-if="Boolean(revealable)"
          :icon="isVisible ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
          :aria-label="isVisible ? 'Hide PIN' : 'Show PIN'"
          :title="isVisible ? 'Hide PIN' : 'Show PIN'"
          :disabled="Boolean(disabled)"
          variant="text"
          size="small"
          type="button"
          @click="isVisible = !isVisible"
        />
        <v-btn
          v-if="Boolean(clearable)"
          icon="mdi-backspace-outline"
          aria-label="Remove last PIN digit"
          title="Remove last digit"
          :disabled="Boolean(disabled) || !(modelValue ?? '')"
          variant="text"
          size="small"
          type="button"
          @click="removeLastDigit"
        />
      </div>
    </div>

    <p v-if="Boolean(error)" class="pin-error-text">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue?: string | null;
    length?: number;
    label?: string;
    autofocus?: boolean;
    error?: string | null;
    type?: 'password' | 'number' | 'text';
    disabled?: boolean;
    revealable?: boolean;
    clearable?: boolean;
  }>(),
  {
    modelValue: '',
    length: 4,
    label: '',
    autofocus: false,
    error: '',
    type: 'password',
    disabled: false,
    revealable: true,
    clearable: true,
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const isVisible = ref(false);

function removeLastDigit() {
  emit('update:modelValue', (props.modelValue ?? '').slice(0, -1));
}

function handlePinUpdate(value: string | number | null) {
  emit('update:modelValue', String(value ?? '').replace(/\D/g, ''));
}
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
  flex: 1;
}

.pin-input-row {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 400px;
  gap: 0.25rem;
}

.pin-actions {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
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
