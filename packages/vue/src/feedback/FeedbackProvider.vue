<script setup lang="ts">
import { provide, shallowRef, watchEffect } from 'vue'
import FeedbackItem from './FeedbackItem.vue'
import { createFeedbackApi, feedbackKey, type FeedbackEntry, type VisibleEntry } from './api'
const entries = shallowRef<VisibleEntry[]>([])
const modalHost = shallowRef<HTMLElement | null>(null)
const kinds = ['notification', 'message'] as const
let nextId = 0
function add(entry: FeedbackEntry) {
  const id = ++nextId
  const origin = typeof document !== 'undefined' && document.activeElement instanceof HTMLElement ? document.activeElement : null
  entries.value = [{ ...entry, id, origin, revision: 0 }, ...entries.value]
  return id
}
function remove(id: number) { entries.value = entries.value.filter(item => item.id !== id) }
function replace(id: number, entry: FeedbackEntry) {
  entries.value = entries.value.map(item => item.id === id ? { ...entry, id, origin: item.origin, revision: item.revision + 1 } : item)
}
provide(feedbackKey, createFeedbackApi(add, remove, replace, kind => { entries.value = entries.value.filter(item => item.kind !== kind) }))
watchEffect(onCleanup => {
  if (!entries.value.length || typeof document === 'undefined') { modalHost.value = null; return }
  function sync() {
    const selector = 'dialog:modal, [role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]'
    modalHost.value = document.activeElement?.closest<HTMLElement>(selector) ?? Array.from(document.querySelectorAll<HTMLElement>(selector)).at(-1) ?? null
  }
  sync()
  const observer = new MutationObserver(sync)
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open', 'data-state'] })
  document.addEventListener('focusin', sync)
  onCleanup(() => { observer.disconnect(); document.removeEventListener('focusin', sync) })
}, { flush: 'post' })
</script>
<template><slot />
  <Teleport :to="modalHost ?? 'body'" :disabled="!modalHost">
    <div v-for="kind in kinds" :key="kind" :data-feedback-region="kind" aria-live="polite" aria-relevant="additions text"
      class="pointer-events-none fixed z-50 grid max-h-[44dvh] gap-2 overflow-y-auto overscroll-contain p-1"
      :class="kind === 'notification' ? 'inset-x-2 top-[max(.5rem,env(safe-area-inset-top))] sm:start-auto sm:w-88' : 'inset-x-2 bottom-[max(.5rem,env(safe-area-inset-bottom))] justify-items-center sm:mx-auto sm:max-w-lg'">
      <FeedbackItem v-for="item in entries.filter(entry => entry.kind === kind)" :key="item.id" :entry="item" @dismiss="remove(item.id)" />
    </div>
  </Teleport>
</template>
