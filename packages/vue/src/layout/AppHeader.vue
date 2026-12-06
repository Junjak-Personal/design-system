<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>
<template><header class="flex min-w-0 flex-wrap items-center gap-3 border-b border-border px-5 py-4"><slot name="leading" />
  <div class="min-w-0 flex-1"><h1 class="text-2xl leading-tight font-bold">{{ title }}</h1><p v-if="description || $slots.description" class="mt-1 text-sm text-muted-foreground"><slot name="description">{{ description }}</slot></p></div>
  <div v-if="$slots.actions" class="ms-auto flex flex-wrap justify-end gap-2"><slot name="actions" /></div>
</header></template>
