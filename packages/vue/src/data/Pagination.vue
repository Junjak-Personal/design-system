<script setup lang="ts">
import { computed } from 'vue'
import { pageRange } from '../../../../src/components/data/table-core'
import { dataLabels } from '../../../../src/components/data/copy'
import { useLocale } from '../ui/theme'
import type { PaginationOptions } from './model'

const props = defineProps<Omit<PaginationOptions, 'onChange'> & { total: number }>()
const emit = defineEmits<{ change: [page: number, size: number]; 'update:page': [page: number]; 'update:pageSize': [size: number] }>()
const locale = useLocale()
const copy = computed(() => dataLabels[locale.value])
const range = computed(() => pageRange(props.total, props.page, props.pageSize))
const sizes = computed(() => [...new Set([...(props.pageSizes ?? []).filter(n => Number.isSafeInteger(n) && n > 0), range.value.size])].sort((a,b) => a-b))
const controls = computed(() => {
  const {current, pages} = range.value
  return [
    {id:'first', label:copy.value.first, icon:'«', page:1, disabled:current === 1},
    {id:'previous', label:copy.value.previous, icon:'‹', page:current-1, disabled:current === 1},
    {id:'next', label:copy.value.next, icon:'›', page:current+1, disabled:current === pages},
    {id:'last', label:copy.value.last, icon:'»', page:pages, disabled:current === pages},
  ]
})
function change(page: number, size: number) {
  emit('update:page', page)
  emit('update:pageSize', size)
  emit('change', page, size)
}
function resize(event: Event) {
  if (event.currentTarget instanceof HTMLSelectElement) change(1, Number(event.currentTarget.value))
}
</script>
<template>
  <nav :aria-label="copy.nav" class="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
    <div class="flex flex-wrap items-center gap-3">
      <output class="tabular-nums text-muted-foreground">{{ range.count ? range.start + 1 : 0 }}–{{ range.end }} / {{ range.count }}</output>
      <label v-if="pageSizes" class="flex items-center gap-2">{{ copy.size }}
        <select :value="range.size" class="ds-control min-h-9 rounded-md border border-input bg-background px-2" data-testid="pagination-size-select" @change="resize">
          <option v-for="size in sizes" :key="size" :value="size">{{ size }}</option>
        </select>
      </label>
    </div>
    <div class="ms-auto flex items-center gap-1">
      <span aria-current="page" class="me-1 tabular-nums"><span class="sr-only">{{ copy.page }}</span>{{ range.current }} / {{ range.pages }}</span>
      <button v-for="control in controls" :key="control.id" type="button" class="size-8 rounded-md border" :disabled="control.disabled"
        :aria-label="control.label" :title="control.label" :data-testid="'pagination-page-' + control.id" @click="change(control.page, range.size)">{{ control.icon }}</button>
    </div>
  </nav>
</template>
