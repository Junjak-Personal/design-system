<script setup lang="ts">
import { ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import close from '@iconify-icons/material-symbols/close'
import Button from '../ui/Button.vue'
import { useDismissTimer } from './use-dismiss'
import type { NoticeAction } from './api'
const props = defineProps<{ message: string | null; dismissLabel: string; returnFocusRef?: HTMLElement | null } & (
  | { action: NoticeAction; durationMs?: never }
  | { action?: never; durationMs?: number }
)>()
const emit = defineEmits<{ dismiss: [] }>()
const element = ref<HTMLDivElement | null>(null)
const origin = ref<HTMLElement | null>(null)
const { hovered, focused, blur } = useDismissTimer(() => props.message, () => props.durationMs, () => !!props.action, () => emit('dismiss'))
watch(() => props.message !== null, open => {
  if (open && typeof document !== 'undefined') origin.value = document.activeElement instanceof HTMLElement ? document.activeElement : null
  else { hovered.value = false; focused.value = false }
}, { immediate: true })
function dismiss() {
  if (element.value?.contains(document.activeElement)) (props.returnFocusRef ?? origin.value)?.focus({ preventScroll: true })
  emit('dismiss')
}
</script>
<template><div ref="element" :class="message !== null ? 'fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-50 mx-auto flex w-fit max-w-[min(32rem,calc(100%-1.5rem))] flex-wrap items-center gap-2 rounded-lg bg-foreground px-3 py-2 text-background shadow-lg' : 'sr-only'"
  @pointerenter="hovered = true" @pointerleave="hovered = false" @focusin="focused = true" @focusout="blur" @keydown.esc.stop="dismiss">
  <span role="status" aria-atomic="true" class="min-w-0 flex-[1_1_8rem] wrap-anywhere px-1 text-sm">{{ message }}</span>
  <div v-if="message !== null" class="ms-auto flex max-w-full items-center gap-2">
    <Button v-if="action" variant="outline" data-testid="snackbar-action-activate" @click="dismiss(); action.onClick()">{{ action.label }}</Button>
    <Button variant="ghost" size="icon" :aria-label="dismissLabel" data-testid="snackbar-message-dismiss" @click="dismiss"><Icon :icon="close" aria-hidden="true" /></Button>
  </div>
</div></template>
