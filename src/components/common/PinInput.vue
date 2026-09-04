<template>
  <div class="flex flex-col items-center">
    <label v-if="Boolean(label)" class="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
      {{ label ?? '' }}
    </label>

    <input
      type="password"
      :maxlength="length ?? 4"
      :value="modelValue ?? ''"
      :autofocus="Boolean(autofocus)"
      :placeholder="placeholderText"
      :class="[
        'text-center font-mono text-2xl font-bold py-2.5 border rounded-xl focus:outline-none transition-all',
        length === 6 ? 'w-56 tracking-[0.6em]' : 'w-44 tracking-[0.9em]',
        hasError
          ? 'border-red-300 focus:border-red-600 focus:ring-1 focus:ring-red-600'
          : 'border-zinc-300 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900'
      ]"
      @input="handleInput"
    />

    <p v-if="Boolean(error)" class="text-[11px] text-red-600 mt-1.5 font-medium">
      {{ error ?? '' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue?: string | null;
    length?: number;
    label?: string;
    autofocus?: boolean;
    error?: string | null;
  }>(),
  {
    modelValue: '',
    length: 4,
    label: '',
    autofocus: false,
    error: '',
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const hasError = computed(() => Boolean(props.error));
const placeholderText = computed(() => '•'.repeat(props.length ?? 4));

function handleInput(event: Event) {
  const target = event?.target as HTMLInputElement | null;
  const rawValue = target?.value ?? '';
  // Only keep numeric digits
  const sanitized = rawValue.replace(/\D/g, '').slice(0, props.length ?? 4);
  emit('update:modelValue', sanitized);
}
</script>
