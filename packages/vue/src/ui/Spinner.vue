<script setup lang="ts">
defineProps<{ label?: string }>()
</script>
<template><span :role="label ? 'status' : undefined" :aria-hidden="label ? undefined : true"
  class="inline-flex size-4 shrink-0 rounded-full border-2 border-current border-e-transparent motion-safe:animate-spin">
  <span v-if="label" class="sr-only">{{ label }}</span>
</span></template>
