<script setup lang="ts">
import { computed, ref, type VNode } from 'vue'
import { Icon } from '@iconify/vue'
import arrow from '@iconify-icons/material-symbols/chevron-right'
import Button from '../ui/Button.vue'
import { toggleTreeItem, treeKey, treeRowClick, treeTabStop, visibleTreeRows, type TreeNode, type TreeRow } from '../../../../src/components/workspace/tree-model'

const props = defineProps<{ label: string; items: readonly TreeNode[] }>()
const expanded = defineModel<string[]>('expanded', { required: true })
const selected = defineModel<string>('selected')
const emit = defineEmits<{ select: [id: string] }>()
defineSlots<{
  row?(props: {row: TreeRow; toggle: () => void}): VNode[]
  label?(props: {row: TreeRow}): VNode[]
  actions?(props: {row: TreeRow}): VNode[]
}>()
const focused = ref<string>()
const rows = computed(() => visibleTreeRows(props.items, expanded.value))
const tabStop = computed(() => treeTabStop(rows.value, focused.value, selected.value))
function toggle(id: string) { expanded.value = toggleTreeItem(expanded.value, id) }
function select(id: string) { selected.value = id; emit('select', id) }
function key(event: KeyboardEvent, index: number) {
  if (event.currentTarget instanceof HTMLElement) treeKey(event, event.currentTarget, rows.value, index, toggle, select)
}
function click(event: MouseEvent, id: string) {
  if (event.currentTarget instanceof HTMLElement) treeRowClick(event, event.currentTarget, () => select(id))
}
</script>

<template>
  <div role="tree" :aria-label="label" class="grid min-w-0 gap-1">
    <div v-for="(row, i) in rows" :key="row.node.id" role="treeitem" :tabindex="tabStop === row.node.id ? 0 : -1"
      :aria-label="row.node.label" :aria-level="row.level" :aria-posinset="row.position" :aria-setsize="row.size"
      :aria-expanded="row.expanded" :aria-selected="row.node.id === selected" :data-testid="'tree-item-select-' + i"
      class="flex min-h-11 min-w-0 items-center gap-2 rounded-md border border-border bg-card pe-2 text-start outline-offset-2 aria-selected:bg-accent"
      :style="{paddingInlineStart: (row.level - 1 + .5) + 'rem'}" @focusin="focused = row.node.id"
      @click="click($event, row.node.id)" @keydown="key($event, i)">
      <slot name="row" :row="row" :toggle="() => { if (row.expanded !== undefined) toggle(row.node.id) }">
      <Button v-if="row.expanded !== undefined" variant="outline" size="icon-sm" :tabindex="-1" :aria-expanded="row.expanded"
        :aria-label="row.node.label" :data-testid="'tree-folder-toggle-' + i" @click="toggle(row.node.id)">
        <Icon :icon="arrow" aria-hidden="true" :class="row.expanded ? 'rotate-90' : 'rtl:rotate-180'" />
      </Button>
      <div class="min-w-0 flex-1 truncate"><slot name="label" :row="row">{{ row.node.label }}</slot></div>
      <span v-if="$slots.actions" data-tree-action><slot name="actions" :row="row" /></span>
      </slot>
    </div>
  </div>
</template>
