<template>
  <div
    v-if="!!message"
    class="p-3 rounded-xl bg-red-50 border border-red-100 flex items-center gap-2 text-xs text-red-700 font-medium animate-fade-in"
  >
    <svg class="w-4 h-4 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <circle cx="12" cy="12" r="10" stroke-width="2" />
      <line x1="12" y1="8" x2="12" y2="12" stroke-width="2" />
      <line x1="12" y1="16" x2="12.01" y2="16" stroke-width="2" />
    </svg>
    <span class="break-words">{{ message ?? 'An unexpected error occurred' }}</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  message?: string | null;
}>();
</script>
