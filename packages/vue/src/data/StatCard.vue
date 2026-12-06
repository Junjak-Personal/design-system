<script setup lang="ts">
defineProps<{ label: string; value?: string | number; description?: string }>()
</script>
<template>
  <div data-slot="card" class="grid min-w-0 gap-2 rounded-xl border bg-card px-6 py-5">
    <p class="text-sm text-muted-foreground">{{ label }}</p>
    <div class="text-3xl font-semibold tabular-nums"><slot name="value">{{ value }}</slot></div>
    <div v-if="description || $slots.description" class="text-sm text-muted-foreground"><slot name="description">{{ description }}</slot></div>
  </div>
</template>
