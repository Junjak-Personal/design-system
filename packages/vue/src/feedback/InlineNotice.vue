<script setup lang="ts">
import { Icon } from '@iconify/vue'
import info from '@iconify-icons/material-symbols/info-outline'
import success from '@iconify-icons/material-symbols/check-circle-outline'
import error from '@iconify-icons/material-symbols/error-outline'
import Button from '../ui/Button.vue'
import type { NoticeAction } from './api'
withDefaults(defineProps<{ tone?: 'info' | 'success' | 'error'; title: string; description?: string; action?: NoticeAction }>(), { tone: 'info' })
const icons = { info, success, error }
const colors = { info: 'text-accent-foreground', success: 'text-[var(--success)]', error: 'text-destructive' }
</script>
<template><div class="flex min-w-0 flex-wrap items-start gap-x-3 gap-y-2 rounded-lg border border-border bg-card p-4 text-card-foreground">
  <Icon :icon="icons[tone]" :class="colors[tone]" aria-hidden="true" class="mt-0.5 size-5 shrink-0" />
  <div :role="tone === 'error' ? 'alert' : 'status'" aria-atomic="true" class="min-w-0 flex-[1_1_12rem] wrap-anywhere"><p class="font-semibold">{{ title }}</p><p v-if="description" class="mt-1 text-muted-foreground">{{ description }}</p></div>
  <Button v-if="action" variant="outline" data-testid="notice-action-activate" @click="action.onClick()">{{ action.label }}</Button>
</div></template>
