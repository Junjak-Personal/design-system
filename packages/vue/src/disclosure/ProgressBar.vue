<script setup lang="ts">
import { computed, useId } from 'vue'
import type { ProgressBarProps } from './types'
const props = defineProps<ProgressBarProps>()
const id = useId()
const total = computed(() => (props.max && Number.isFinite(props.max) && props.max > 0) ? props.max : 100)
const current = computed(() => props.value !== undefined && Number.isFinite(props.value) ? Math.min(total.value, Math.max(0, props.value)) : undefined)
</script>
<template><div class="grid min-w-0 gap-1.5"><div class="flex items-baseline justify-between gap-3 text-sm">
  <label :for="id" class="font-medium">{{ label }}</label><span v-if="current !== undefined" aria-hidden="true" class="text-muted-foreground tabular-nums">{{ current === total ? 100 : Math.min(99, Math.round(current / total * 100)) }}%</span>
</div><progress :id="id" class="block h-3 w-full accent-accent-foreground" :value="current" :max="total" /></div></template>
