<script setup lang="ts">
defineProps<{ label: string; items: readonly { id: string; term: string; value?: string | number }[] }>()
</script>
<template>
  <dl :aria-label="label" class="divide-y overflow-hidden rounded-lg border bg-card text-card-foreground">
    <div v-for="item in items" :key="item.id" class="grid min-w-0 gap-1 px-4 py-3 sm:grid-cols-[minmax(8rem,1fr)_3fr] sm:gap-4">
      <dt class="text-sm font-medium text-muted-foreground">{{ item.term }}</dt>
      <dd class="min-w-0 break-words text-sm"><slot name="value" :item="item">{{ item.value }}</slot></dd>
    </div>
  </dl>
</template>
