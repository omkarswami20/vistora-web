<template>
  <div class="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 bg-zinc-50/50">
    <div class="w-full max-w-md bg-white rounded-2xl border border-zinc-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8">
      <!-- Card Header -->
      <div :class="[Boolean(center) ? 'text-center' : '', 'mb-7']">
        <div
          :class="[
            'inline-flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-950 text-white mb-4 shadow-xs',
            Boolean(center) ? 'mx-auto' : ''
          ]"
        >
          <slot name="icon">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 7l9 12 9-12" />
              <path d="M7 7l5 7 5-7" stroke-width="2" opacity="0.6" />
            </svg>
          </slot>
        </div>

        <h1 class="text-xl font-bold text-zinc-900 tracking-tight">
          {{ title ?? '' }}
        </h1>
        <p v-if="Boolean(subtitle)" class="text-xs text-zinc-500 mt-1 max-w-xs" :class="Boolean(center) ? 'mx-auto' : ''">
          {{ subtitle ?? '' }}
        </p>
      </div>

      <!-- Card Body Slot -->
      <slot />

      <!-- Optional Card Footer Slot -->
      <div v-if="$slots.footer" class="mt-6 pt-4 border-t border-zinc-100 text-center">
        <slot name="footer" />
      </div>
    </div>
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
