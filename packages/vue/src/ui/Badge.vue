<script setup lang="ts">
import styles from '../../../../src/components/ui/badge.module.css'
import type { BadgeTone } from './types'
withDefaults(defineProps<{ tone?: BadgeTone }>(), { tone: 'neutral' })
</script>
<template><span data-slot="badge" :data-tone="tone" class="inline-flex items-center rounded-sm border px-1.5 py-0.5 text-xs leading-none font-bold"
  :class="tone === 'neutral' ? 'bg-secondary text-secondary-foreground' : [styles.indicator, styles.tinted]"><slot /></span></template>
