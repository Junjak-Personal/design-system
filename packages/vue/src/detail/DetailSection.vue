<script setup lang="ts">
import { useId } from 'vue'
defineProps<{ title: string }>()
const heading = useId()
</script>

<template>
  <section :aria-labelledby="heading" class="min-w-0 border-t border-border py-5">
    <div class="mb-3 flex items-center justify-between gap-3">
      <h2 :id="heading" class="text-sm font-semibold text-muted-foreground">{{ title }}</h2>
      <slot name="action" />
    </div>
    <slot />
  </section>
</template>
