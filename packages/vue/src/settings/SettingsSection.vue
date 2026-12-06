<script setup lang="ts">
import { useId } from 'vue'
defineProps<{ title: string; description?: string }>()
const id = useId()
</script>

<template>
  <section :aria-labelledby="id" class="min-w-0">
    <header class="mb-2 flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <div class="min-w-0 flex-1 wrap-anywhere">
        <h2 :id="id" class="text-base leading-snug font-semibold text-foreground">{{ title }}</h2>
        <p v-if="description" class="mt-1 text-sm leading-relaxed text-muted-foreground">{{ description }}</p>
      </div>
      <slot name="action" />
    </header>
    <div class="divide-y divide-border"><slot /></div>
  </section>
</template>
