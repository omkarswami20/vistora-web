<template>
  <button
    :type="type ?? 'button'"
    :disabled="Boolean(disabled) || Boolean(loading)"
    :class="[
      'w-full font-medium text-xs rounded-xl py-2.5 px-4 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-40 disabled:cursor-not-allowed',
      variantClasses
    ]"
    @click="(e) => $emit('click', e)"
  >
    <!-- Loading Spinner -->
    <svg
      v-if="Boolean(loading)"
      class="animate-spin w-3.5 h-3.5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>

    <slot>
      <span>{{ text ?? 'Submit' }}</span>
    </slot>
  </button>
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
  }>(),
  {
    type: 'button',
    loading: false,
    disabled: false,
    text: '',
    variant: 'primary',
  }
);

defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();

const variantClasses = computed(() => {
  switch (props.variant ?? 'primary') {
    case 'secondary':
      return 'bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-200';
    case 'danger':
      return 'bg-red-600 hover:bg-red-700 text-white';
    case 'ghost':
      return 'bg-transparent hover:bg-zinc-100 text-zinc-600 border-none shadow-none';
    case 'primary':
    default:
      return 'bg-zinc-950 hover:bg-zinc-800 text-white';
  }
});
</script>
