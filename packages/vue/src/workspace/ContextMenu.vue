<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue'
import { Icon } from '@iconify/vue'
import more from '@iconify-icons/material-symbols/more-horiz'
import Button from '../ui/Button.vue'
import { useLocale } from '../ui/theme'
import { buttonVariants } from '../ui/button-variants'
import { backLabels, contextItems, connectContextMenu, menuItemStyle, menuPanelStyle, type ContextMenuAction } from '../../../../src/components/workspace/context-menu-model'

const props = defineProps<{ label: string; backLabel?: string; items: readonly ContextMenuAction[] }>()
const emit = defineEmits<{ 'update:open': [open: boolean] }>()
const host = useTemplateRef<HTMLDivElement>('host')
const trigger = useTemplateRef<HTMLButtonElement>('trigger')
const menu = useTemplateRef<HTMLDivElement>('menu')
const locale = useLocale()
const previous = computed(() => props.backLabel ?? backLabels[locale.value])
const id = useId()
const open = ref(false)
const path = ref<string[]>([])
const visible = computed(() => contextItems(props.items, path.value))
let disconnect: (() => void) | undefined

function back() {
  if (!path.value.length) return false
  path.value = path.value.slice(0, -1)
  return true
}
function pick(action: ContextMenuAction) {
  if (action.children) path.value = [...path.value, action.id]
  else {
    menu.value?.hidePopover()
    trigger.value?.focus({preventScroll:true})
    action.onSelect()
  }
}
onMounted(() => {
  if (!host.value || !trigger.value || !menu.value) return
  disconnect = connectContextMenu(host.value, trigger.value, menu.value, next => {
    open.value = next
    if (!next) path.value = []
    emit('update:open', next)
  }, back)
})
onBeforeUnmount(() => disconnect?.())
watch([path, open], () => {
  if (open.value) menu.value?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()
}, {flush:'post'})
</script>

<template>
  <div ref="host" class="flex min-w-0 items-center gap-1">
    <div class="min-w-0 flex-1"><slot /></div>
    <button ref="trigger" type="button" :class="buttonVariants({variant:'outline', size:'icon-sm'})" :aria-label="label"
      :title="label" aria-haspopup="menu" :aria-controls="id" :aria-expanded="open" :disabled="!items.some(item => !item.disabled)"
      data-testid="context-menu-open"><Icon :icon="more" aria-hidden="true" /></button>
    <div :id="id" ref="menu" popover="auto" role="menu" :aria-label="label" :class="menuPanelStyle">
      <Button v-if="path.length" role="menuitem" variant="outline" :tabindex="-1" :class="menuItemStyle"
        :aria-label="previous" data-testid="context-menu-back" @click.stop="back">‹ {{ previous }}</Button>
      <template v-for="(action, i) in visible" :key="action.id">
      <hr v-if="i > 0 && action.startGroup" role="separator" class="my-1 border-border">
      <Button role="menuitem" variant="outline" :tabindex="-1"
        :disabled="action.disabled" :aria-haspopup="action.children ? 'menu' : undefined"
        :class="[menuItemStyle, action.destructive && 'mt-2 text-destructive']" :data-testid="'context-menu-select-' + i"
        @click.stop="pick(action)">{{ action.label }}<span v-if="action.children" aria-hidden="true" class="ms-auto">›</span></Button>
      </template>
    </div>
  </div>
</template>
