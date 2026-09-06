<template>
  <v-alert
    v-if="Boolean(message)"
    type="error"
    variant="tonal"
    density="compact"
    rounded="lg"
    class="app-error-alert"
  >
    {{ message }}
  </v-alert>
</template>

<script setup lang="ts">
defineProps<{
  message?: string | null;
}>();
</script>

<style scoped>
.app-error-alert {
  font-size: 0.8125rem;
  margin-bottom: 0.5rem;
}
</style>
