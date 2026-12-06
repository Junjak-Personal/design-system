<script setup lang="ts" generic="Value extends string">
import { computed, ref, shallowRef, useId, watch, watchPostEffect } from 'vue'
import { PopoverAnchor, PopoverRoot, PopoverContent } from 'reka-ui'
import { Icon } from '@iconify/vue'
import check from '@iconify-icons/material-symbols/check'
import expand from '@iconify-icons/material-symbols/expand-more'
import type { ComboboxProps, ComboboxOption } from './field'
const props = defineProps<ComboboxProps<Value>>()
const model = defineModel<Value | null>({ default: null })
const id = useId()
const trigger = ref<HTMLButtonElement>()
const candidate = shallowRef<Value | null>(null)
const enabled = computed(() => props.options.filter(option => !option.disabled))
const selected = computed(() => props.options.find(option => option.value === model.value))
const current = computed(() => enabled.value.find(option => option.value === candidate.value)
  ?? enabled.value.find(option => option.value === model.value) ?? enabled.value[0])
const open = computed(() => candidate.value !== null && !!current.value && !props.disabled)
const activeId = computed(() => id + '-option-' + props.options.indexOf(current.value))
let prefix = ''
let lastTyped = 0
function toggle() {
  if (open.value) close()
  else candidate.value = current.value?.value ?? null
}
function highlight(option: ComboboxOption<Value>) {
  if (!option.disabled) candidate.value = option.value
}
function close() {
  candidate.value = null
  prefix = ''
}
function commit(option: ComboboxOption<Value>) {
  if (option.disabled) return
  model.value = option.value
  close()
}
function keyboard(event: KeyboardEvent) {
  if (!current.value || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
  const key = event.key
  if (key === 'Tab') { close(); return }
  if (key === 'Escape') {
    if (open.value) { event.preventDefault(); event.stopPropagation(); close() }
    return
  }
  const elapsed = performance.now() - lastTyped
  if (elapsed >= 600) prefix = ''
  if (key === 'Enter' || (key === ' ' && (!open.value || !prefix))) {
    event.preventDefault()
    if (open.value) commit(current.value)
    else candidate.value = current.value.value
    return
  }
  const options = enabled.value
  const index = options.indexOf(current.value)
  if (['ArrowDown','ArrowUp','Home','End'].includes(key)) {
    event.preventDefault()
    prefix = ''
    const last = options.length - 1
    let next = index
    if (key === 'Home') next = 0
    if (key === 'End') next = last
    if (key === 'ArrowDown' && open.value) next = Math.min(index + 1, last)
    if (key === 'ArrowUp') next = open.value ? Math.max(0, index - 1) : selected.value ? index : last
    candidate.value = options[next].value
    return
  }
  if (key.length !== 1) return
  event.preventDefault()
  const letter = key.toLocaleLowerCase()
  prefix += letter
  lastTyped = performance.now()
  const repeated = [...prefix].every(char => char === letter)
  const from = repeated && (open.value || selected.value) ? index + 1 : index
  for (let offset = 0; offset < options.length; offset++) {
    const option = options[(from + offset) % options.length]
    if (option.label.toLocaleLowerCase().startsWith(repeated ? letter : prefix)) {
      candidate.value = option.value
      break
    }
  }
}
watch(open, value => { if (!value) close() })
watchPostEffect(() => {
  if (open.value) trigger.value?.ownerDocument.getElementById(activeId.value)?.scrollIntoView({ block: 'nearest' })
})
</script>
<template>
  <div class="grid min-w-0 gap-2">
    <label :id="id + '-label'" :for="id" class="text-sm font-medium">{{ label }}</label>
    <PopoverRoot :open="open" @update:open="!$event && close()">
      <PopoverAnchor as-child>
        <button :id="id" ref="trigger" type="button" role="combobox" :aria-labelledby="id + '-label'" :aria-expanded="open"
          aria-haspopup="listbox" :aria-controls="id + '-options'" :aria-activedescendant="open ? activeId : undefined" :disabled="disabled || !enabled.length"
          class="flex min-h-11 items-center justify-between rounded-md border bg-card px-3" data-testid="combobox-list-toggle"
          @click="toggle" @keydown="keyboard" @blur="close">
          <span>{{ selected?.label ?? placeholder }}</span><Icon :icon="expand" aria-hidden="true" />
        </button>
      </PopoverAnchor>
      <input v-if="name" type="hidden" :name="name" :value="selected?.value ?? ''" :disabled="disabled || !enabled.length">
      <PopoverContent :id="id + '-options'" role="listbox" :aria-labelledby="id + '-label'" :side-offset="4" class="menu"
        @open-auto-focus.prevent @close-auto-focus.prevent @pointer-down-outside="trigger?.contains($event.target as Node) && $event.preventDefault()">
        <div v-for="(option, i) in options" :id="id + '-option-' + i" :key="option.value" role="option" :aria-selected="model === option.value" :aria-disabled="option.disabled"
          class="option" :data-active="current?.value === option.value" :data-testid="'combobox-option-select-' + i"
          @mousedown.prevent @pointermove="highlight(option)" @click="commit(option)">
          {{ option.label }}<Icon v-if="option.value === model" :icon="check" aria-hidden="true" />
        </div>
      </PopoverContent>
    </PopoverRoot>
  </div>
</template>
<style scoped>
.menu { z-index: 50; width: var(--reka-popover-trigger-width); max-height: min(15rem, var(--reka-popover-content-available-height)); overflow: auto; padding: .25rem; border: 1px solid var(--ds-field-border); border-radius: var(--ds-radius-card); color: var(--foreground); background: var(--card); box-shadow: 0 6px 22px #0002; }
.option { display: flex; min-height: 2.5rem; align-items: center; justify-content: space-between; gap: .5rem; padding: .45rem .65rem; border-radius: calc(var(--ds-radius-control) * .7); cursor: pointer; }
.option[data-active=true] { outline: 2px solid var(--accent-foreground); outline-offset: -2px; background: var(--secondary); }
.option[aria-disabled=true] { opacity: .5; cursor: not-allowed; }
</style>
