<script setup lang="ts">
import { useId } from 'vue'
import { Icon } from '@iconify/vue'
import chevron from '@iconify-icons/material-symbols/expand-more'
import motion from '../../../../src/components/motion/motion.module.css'
import type { AccordionProps } from './types'
defineProps<AccordionProps>()
const group = useId()
</script>
<template><div v-if="items.length" role="group" :aria-label="label" class="divide-y divide-border rounded-lg border border-border bg-card text-card-foreground">
  <details v-for="(item, index) in items" :key="item.id" :name="mode === 'single' ? group : undefined" :class="motion.disclosure" class="group">
    <summary :data-testid="'accordion-item-toggle-' + index" class="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md px-4 py-3 text-sm font-semibold hover:bg-muted focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
      <Icon :icon="chevron" aria-hidden="true" class="size-5 shrink-0 -rotate-90 text-muted-foreground group-open:rotate-0 motion-safe:transition-transform" />{{ item.title }}
    </summary>
    <div class="min-w-0 px-4 pt-1 pb-4 text-sm leading-relaxed"><slot name="content" :item="item">{{ item.content }}</slot></div>
  </details>
</div></template>
