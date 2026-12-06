<script setup lang="ts">
import { computed, ref } from 'vue'
import { Icon } from '@iconify/vue'
import closeIcon from '@iconify-icons/material-symbols/close'
import check from '@iconify-icons/material-symbols/check-circle-outline'
import error from '@iconify-icons/material-symbols/error-outline'
import info from '@iconify-icons/material-symbols/info-outline'
import warning from '@iconify-icons/material-symbols/warning-outline'
import Button from '../ui/Button.vue'
import Spinner from '../ui/Spinner.vue'
import { useLocale } from '../ui/theme'
import { useDismissTimer } from './use-dismiss'
import type { VisibleEntry } from './api'
const props = defineProps<{ entry: VisibleEntry }>()
const emit = defineEmits<{ dismiss: [] }>()
const locale = useLocale()
const labels = { ko: '닫기', en: 'Dismiss', ja: '閉じる' }
const icons = { success: check, error, info, warning }
const colors = { success: 'text-success', error: 'text-danger', info: 'text-info', warning: 'text-warning' }
const el = ref<HTMLElement | null>(null)
const type = computed(() => props.entry.options.type ?? 'info')
const title = computed(() => props.entry.kind === 'message' ? props.entry.content : props.entry.options.title)
const notification = computed(() => props.entry.kind === 'notification' ? props.entry.options : undefined)
const { hovered, focused, blur } = useDismissTimer(() => props.entry.revision,
  () => props.entry.options.durationMs ?? (props.entry.kind === 'message' && type.value !== 'loading' ? 4000 : 0),
  () => !!notification.value?.action, () => emit('dismiss'))
function dismiss() {
  if (el.value?.contains(document.activeElement) && props.entry.origin?.isConnected) props.entry.origin.focus({ preventScroll: true })
  emit('dismiss')
}
</script>
<template><div ref="el" :data-feedback-type="type" class="pointer-events-auto flex min-w-0 max-w-full items-start gap-2.5 rounded-lg border bg-card p-3 text-card-foreground shadow-md"
  @pointerenter="hovered = true" @pointerleave="hovered = false" @focusin="focused = true" @focusout="blur" @keydown.esc.stop.prevent="dismiss">
  <span class="mt-0.5 inline-flex shrink-0"><Spinner v-if="type === 'loading'" /><Icon v-else :icon="icons[type]" :class="colors[type]" aria-hidden="true" class="size-5" /></span>
  <div class="min-w-0 flex-1 self-center text-sm wrap-anywhere"><p class="font-medium">{{ title }}</p><p v-if="notification?.content" class="mt-1 text-muted-foreground">{{ notification.content }}</p>
    <Button v-if="notification?.action" variant="outline" size="sm" class="mt-2" :data-testid="'feedback-action-activate-' + entry.id" @click="dismiss(); notification.action.onClick()">{{ notification.action.label }}</Button>
  </div>
  <Button variant="ghost" size="icon-xs" :aria-label="labels[locale] + ' · ' + title" :data-testid="'feedback-item-dismiss-' + entry.id" @click="dismiss"><Icon :icon="closeIcon" aria-hidden="true" /></Button>
</div></template>
