<script setup lang="ts">
import Badge from './Badge.vue'
import type { BadgeTone } from './types'
withDefaults(defineProps<{ count: number; showZero?: boolean; tone?: BadgeTone }>(), { tone: 'info' })
</script>
<template><Badge v-if="Number.isSafeInteger(count) && count >= 0 && (showZero || count > 0)" :tone="tone" class="min-h-5 min-w-5 justify-center rounded-full tabular-nums">
  <template v-if="count > 99"><span aria-hidden="true">99+</span><span class="sr-only">{{ count }}</span></template><template v-else>{{ count }}</template>
</Badge></template>
