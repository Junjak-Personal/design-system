<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import AdaptiveDialog from '../AdaptiveDialog.vue'
import { compactSidebarQuery, resizeSidebar, sidebarResizeKey, sidebarSize } from '../../../../src/components/workspace/sidebar-model'
import styles from '../../../../src/components/workspace/sidebar.module.css'

const props = defineProps<{ label: string; closeLabel: string; resizeLabel: string; collapsed?: boolean; minWidth?: number; maxWidth?: number; resizable?: boolean }>()
const open = defineModel<boolean>('open', { required:true })
const width = defineModel<number>('width', {default:272})
const size = computed(() => sidebarSize({...props, width:width.value}))
const compact = ref(false)
const id = useId()
let query: MediaQueryList | undefined
let opener: HTMLElement | undefined
watch([open, compact], ([isOpen, isCompact]) => {
  if (isOpen && isCompact && document.activeElement instanceof HTMLElement) opener = document.activeElement
}, {flush:'sync'})
function restoreFocus(event: Event) {
  if (!opener?.isConnected) return
  event.preventDefault()
  opener.focus({preventScroll:true})
  opener = undefined
}
function check() { compact.value = query?.matches ?? false }
onMounted(() => { query = window.matchMedia(compactSidebarQuery); check(); query.addEventListener('change', check) })
onBeforeUnmount(() => query?.removeEventListener('change', check))
function change(value: number) { width.value = Math.max(size.value.min, Math.min(size.value.max, value)) }
function drag(event: PointerEvent) {
  if (event.currentTarget instanceof HTMLElement) resizeSidebar(event, event.currentTarget, change)
}
function key(event: KeyboardEvent) {
  if (event.currentTarget instanceof HTMLElement) sidebarResizeKey(event, event.currentTarget, size.value, change)
}
</script>

<template>
  <AdaptiveDialog v-if="compact" variant="dialog" :class="styles.drawer" v-model:open="open" :title="label" :close-label="closeLabel" @close-auto-focus="restoreFocus">
    <slot name="header" /><nav :aria-label="label"><slot /></nav>
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </AdaptiveDialog>
  <aside v-else :id="id" :aria-label="label" :hidden="collapsed" :class="styles.panel" :style="{width: size.value + 'px'}">
    <header v-if="$slots.header" :class="styles.header"><slot name="header" /></header>
    <nav :class="styles.body" :aria-label="label"><slot /></nav>
    <footer v-if="$slots.footer" :class="styles.footer"><slot name="footer" /></footer>
    <div v-if="resizable" role="separator" aria-orientation="vertical" tabindex="0" :aria-label="resizeLabel"
      :aria-controls="id" :aria-valuemin="size.min" :aria-valuemax="size.max" :aria-valuenow="size.value"
      :class="styles.resize" data-testid="sidebar-panel-resize" @pointerdown="drag" @keydown="key" />
  </aside>
</template>
