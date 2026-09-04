<template>
  <div class="w-full">
    <label v-if="Boolean(label)" class="block text-xs font-medium text-zinc-700 mb-1.5">
      {{ label ?? '' }}
      <span v-if="Boolean(required)" class="text-red-500">*</span>
    </label>

    <div
      :class="[
        'relative rounded-xl border bg-white transition-all flex items-center',
        hasError
          ? 'border-red-300 focus-within:border-red-600 focus-within:ring-1 focus-within:ring-red-600'
          : 'border-zinc-300 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900'
      ]"
    >
      <!-- Prefix Slot or Static String -->
      <span
        v-if="Boolean(prefix)"
        class="pl-3.5 pr-2.5 my-2 text-zinc-400 font-medium text-xs border-r border-zinc-200 select-none shrink-0"
      >
        {{ prefix ?? '' }}
      </span>

      <input
        :type="type ?? 'text'"
        :value="modelValue ?? ''"
        :placeholder="placeholder ?? ''"
        :maxlength="maxlength"
        :required="Boolean(required)"
        :autofocus="Boolean(autofocus)"
        class="w-full px-3.5 py-2.5 text-sm text-zinc-900 font-medium tracking-wide bg-transparent focus:outline-none placeholder:text-zinc-400"
        @input="handleInput"
      />
    </div>

    <p v-if="Boolean(error)" class="text-[11px] text-red-600 mt-1 font-medium">
      {{ error ?? '' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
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

const hasError = computed(() => Boolean(props.error));

function handleInput(event: Event) {
  const target = event?.target as HTMLInputElement | null;
  emit('update:modelValue', target?.value ?? '');
}
</script>
