<script setup lang="ts">
import styles from '../../../../src/components/ui/badge.module.css'
import type { BadgeTone } from './types'
withDefaults(defineProps<{ tone?: BadgeTone; label: string }>(), { tone: 'neutral' })
</script>
<template><span data-slot="status-dot" :data-tone="tone" :class="styles.indicator" class="inline-flex items-center gap-2 text-sm text-foreground">
  <span aria-hidden="true" :class="styles.dot" class="size-2 shrink-0 rounded-full" />{{ label }}</span></template>
