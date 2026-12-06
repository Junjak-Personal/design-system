<script setup lang="ts" generic="Row">
import { computed, onMounted, ref, shallowRef, useId, useSlots, watch, type VNodeChild } from 'vue'
import type { ListTableSimple } from '@visactor/vtable'
import { pageRange, sortRows, type TableSort } from '../../../../src/components/data/table-core'
import { dataLabels } from '../../../../src/components/data/copy'
import { useLocale } from '../ui/theme'
import type { DataColumn, DataTableState, PaginationOptions } from './model'
import Pagination from './Pagination.vue'
import VTableGrid from './VTableGrid.vue'
const props = defineProps<{ caption: string; columns: readonly DataColumn<Row>[]; state: DataTableState<Row>;
  getRowKey: (row: Row) => PropertyKey; pagination?: PaginationOptions; emptyMessage?: string }>()
const emit = defineEmits<{ pageChange: [page: number, size: number] }>()
const locale = useLocale()
const copy = computed(() => dataLabels[locale.value])
const captionId = useId()
const sort = ref<TableSort | null>(null)
const rows = computed(() => props.state.kind === 'ready' ? sortRows(props.state.rows, props.columns, sort.value, locale.value) : [])
const visible = computed(() => {
  if (!props.pagination) return rows.value
  const { start, end } = pageRange(rows.value.length, props.pagination.page, props.pagination.pageSize)
  return rows.value.slice(start, end)
})
const slots = useSlots()
const canGrid = computed(() => visible.value.length > 0 && props.columns.length > 0 && !slots.cell && props.columns.every(c => c.accessor && !c.render))
const grid = shallowRef<typeof ListTableSimple>()
const textView = ref(false)
onMounted(() => watch(canGrid, async (useGrid, _, cleanup) => {
  if (!useGrid || grid.value) return
  let active = true
  cleanup(() => { active = false })
  try {
    const { ListTableSimple, registerMenu } = await import('@visactor/vtable')
    if (active) { registerMenu(); grid.value = ListTableSimple }
  } catch { /* The accessible HTML table is also the fallback for unavailable canvas engines. */ }
}, { immediate:true }))
function pageChange(page: number, size: number) { props.pagination?.onChange?.(page, size); emit('pageChange',page,size) }
function changeSort(column: string) {
  sort.value = {column, direction: sort.value?.column === column && sort.value.direction === 'ascending' ? 'descending' : 'ascending'}
  if (props.pagination && props.pagination.page !== 1) pageChange(1, props.pagination.pageSize)
}
const Cell = ({ content }: { content: VNodeChild }) => content
</script>
<template>
  <div class="min-w-0 max-w-full">
    <div v-if="canGrid && grid" class="mb-2 flex justify-end">
      <button type="button" class="rounded-md border px-2 py-1" data-testid="table-view-toggle" :aria-pressed="textView" @click="textView = !textView">{{ copy.textView }}</button>
    </div>
    <VTableGrid v-if="canGrid && grid && !textView" :engine="grid" :caption="caption" :columns="columns" :rows="visible" :sort="sort" @sort="changeSort" />
    <div v-else role="region" tabindex="0" :aria-labelledby="captionId" class="max-w-full overflow-x-auto rounded-lg border bg-card">
      <table class="w-full min-w-max border-separate border-spacing-0 text-start text-sm">
        <caption :id="captionId" class="sr-only">{{ caption }}</caption>
        <thead class="bg-muted"><tr><th v-for="col in columns" :key="col.id" scope="col" class="border-b px-3 py-2" :class="col.align === 'end' ? 'text-end' : 'text-start'" :aria-sort="sort?.column === col.id ? sort.direction : undefined">
          <button v-if="col.sortable" type="button" class="rounded-md border px-2 py-1" :disabled="state.kind !== 'ready'" :data-testid="'table-column-sort-' + col.id" @click="changeSort(col.id)">{{ col.heading }} <span aria-hidden="true">{{ sort?.column === col.id ? (sort.direction === 'ascending' ? '↑' : '↓') : '↕' }}</span></button>
          <template v-else>{{ col.heading }}</template>
        </th></tr></thead>
        <tbody><tr v-for="row in visible" :key="getRowKey(row)"><td v-for="col in columns" :key="col.id" class="border-b px-3 py-3" :class="col.align === 'end' ? 'text-end tabular-nums' : 'text-start'">
          <slot name="cell" :row="row" :column="col"><Cell v-if="col.render" :content="col.render(row)" /><template v-else>{{ col.accessor?.(row) }}</template></slot>
        </td></tr></tbody>
      </table>
    </div>
    <p v-if="sort" role="status" class="sr-only">{{ columns.find(c => c.id === sort?.column)?.heading }} · {{ copy[sort.direction] }}</p>
    <p v-if="state.kind === 'loading'" role="status" class="p-4">{{ copy.loading }}</p>
    <div v-else-if="state.kind === 'error'" role="alert" class="p-4">{{ state.message }}
      <button type="button" class="rounded-md border px-2" data-testid="table-error-retry" @click="state.onRetry()">{{ copy.retry }}</button></div>
    <p v-else-if="!rows.length" role="status" class="p-4">{{ emptyMessage ?? copy.empty }}</p>
    <Pagination v-if="state.kind === 'ready' && pagination" :page="pagination.page" :page-size="pagination.pageSize" :page-sizes="pagination.pageSizes" :total="rows.length" @change="pageChange" />
  </div>
</template>
