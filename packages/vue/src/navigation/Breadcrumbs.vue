<script setup lang="ts">
import { Icon } from '@iconify/vue'
import chevron from '@iconify-icons/material-symbols/chevron-right'
import type { PageLink } from '../layout/types'
defineProps<{ label: string; ancestors: readonly PageLink[]; current: string }>()
</script>
<template><nav :aria-label="label"><ol class="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm leading-relaxed">
  <li v-for="(link, index) in ancestors" :key="link.href" class="inline-flex min-w-0 max-w-full items-center gap-1">
    <a :href="link.href" :target="link.target" :rel="link.target === '_blank' ? 'noopener noreferrer' : undefined" :data-testid="'breadcrumbs-ancestor-open-' + index" class="inline-flex min-h-8 min-w-0 items-center rounded-sm px-1 text-muted-foreground underline decoration-transparent underline-offset-4 hover:text-foreground hover:decoration-current">{{ link.label }}</a>
    <Icon :icon="chevron" aria-hidden="true" class="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
  </li><li class="min-w-0 max-w-full px-1 font-medium text-foreground"><span aria-current="page">{{ current }}</span></li>
</ol></nav></template>
