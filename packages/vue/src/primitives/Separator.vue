<script setup lang="ts">
const { orientation = 'horizontal', decorative = false } = defineProps<{
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}>()
</script>

<template>
  <div :role="decorative ? 'none' : 'separator'" :aria-orientation="decorative ? undefined : orientation"
    class="shrink-0 bg-border" :class="orientation === 'vertical' ? 'w-px self-stretch' : 'h-px w-full'" />
</template>
