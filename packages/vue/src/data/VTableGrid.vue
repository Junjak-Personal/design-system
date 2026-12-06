<script setup lang="ts" generic="Row">
import { onMounted, onBeforeUnmount, useTemplateRef, watchEffect } from 'vue'
import type { ListTableSimple, ListTableConstructorOptions } from '@visactor/vtable'
import { readTheme } from '../../../../src/components/data/grid-theme'
import type { TableSort } from '../../../../src/components/data/table-core'
import type { DataColumn } from './model'
const props = defineProps<{ caption: string; columns: readonly DataColumn<Row>[]; rows: readonly Row[]; sort: TableSort | null; engine: typeof ListTableSimple }>()
const emit = defineEmits<{ sort: [id: string] }>()
const host = useTemplateRef('host')
let dispose: (() => void) | undefined
onMounted(() => {
  const el = host.value
  if (!el) return
  const table = new props.engine(el, { columns: [], records: [], defaultRowHeight: 44, defaultHeaderRowHeight: 40,
    autoFillWidth: true, hover: { highlightMode:'row' }, select: { highlightMode:'row', disableHeaderSelect:true }, theme: readTheme(el) })
  table.on('click_cell', ({ col, row }) => { if (row === 0 && props.columns[col]?.sortable) emit('sort', props.columns[col].id) })
  table.on('sort_click', () => false)
  const stop = watchEffect(() => {
    const headers: ListTableConstructorOptions['columns'] = props.columns.map(c => ({
      field:c.id, title:c.heading, showSort:c.sortable, width:'auto', minWidth:100,
      style:{textAlign:c.align === 'end' ? 'right' : 'left'}, disableColumnResize:true,
    }))
    table.updateColumns(headers)
    table.setRecords(props.rows.map(row => Object.fromEntries(props.columns.map(c => [c.id, c.accessor?.(row)]))))
    table.updateSortState(props.sort ? { field:props.sort.column, order:props.sort.direction === 'ascending' ? 'asc' : 'desc' } : null, false)
  })
  const refresh = () => table.updateTheme(readTheme(el))
  const theme = new MutationObserver(refresh)
  for (let p: HTMLElement | null = el; p; p = p.parentElement) theme.observe(p, {attributes:true,attributeFilter:['class','style','data-appearance','data-jds-theme']})
  const media = matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', refresh)
  const size = new ResizeObserver(() => table.resize())
  size.observe(el)
  let active = true
  void document.fonts.ready.then(() => { if (active) table.renderWithRecreateCells() })
  dispose = () => { active = false; stop(); size.disconnect(); theme.disconnect(); media.removeEventListener('change',refresh); table.release() }
})
onBeforeUnmount(() => dispose?.())
</script>
<template>
  <div class="overflow-hidden rounded-lg border bg-card"><div ref="host" data-testid="table-grid-view" role="region"
    :aria-label="caption" class="w-full bg-card font-sans text-foreground" :style="{height: Math.min(480, 40 + rows.length * 44) + 'px'}" /></div>
</template>
