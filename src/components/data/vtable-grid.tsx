import { useEffectEvent, useLayoutEffect, useMemo, useRef } from 'react'
import type { ListTableSimple, ListTableConstructorOptions } from '@visactor/vtable'
import type { DataColumn, TableSort } from './table-model'

type GridRuntime = typeof ListTableSimple
const rowHeight = 44
const headerHeight = 40

import { readTheme } from './grid-theme'

export function VTableGrid<Row>({ caption, Grid, columns, rows, sort, onSort }: {
  caption: string
  Grid: GridRuntime
  columns: readonly DataColumn<Row>[]
  rows: readonly Row[]
  sort: TableSort | null
  onSort: (id: string) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const instance = useRef<ListTableSimple | null>(null)
  const headers = useMemo<ListTableConstructorOptions['columns']>(() => columns.map(column => ({
    field: column.id, title: column.heading, showSort: column.sortable, width: 'auto', minWidth: 100,
    style: { textAlign: column.align === 'end' ? 'right' : 'left' }, disableColumnResize: true,
  })), [columns])
  const records = useMemo(() => rows.map(row => Object.fromEntries(columns.map(column => [column.id, column.accessor?.(row)]))), [columns, rows])
  const sortColumn = useEffectEvent((index: number) => {
    const column = columns[index]
    if (column?.sortable) onSort(column.id)
  })

  useLayoutEffect(() => {
    const element = host.current
    if (!element) return
    const table = new Grid(element, {
      columns: [], records: [], defaultRowHeight: rowHeight, defaultHeaderRowHeight: headerHeight,
      autoFillWidth: true, hover: { highlightMode: 'row' }, select: { highlightMode: 'row', disableHeaderSelect: true },
      theme: readTheme(element),
    })
    instance.current = table
    table.on('click_cell', ({ col, row }) => { if (row === 0) sortColumn(col) })
    table.on('sort_click', () => false)
    const refreshTheme = () => table.updateTheme(readTheme(element))
    const observer = new MutationObserver(refreshTheme)
    for (let ancestor: HTMLElement | null = element; ancestor; ancestor = ancestor.parentElement) {
      observer.observe(ancestor, { attributes: true, attributeFilter: ['class', 'style', 'data-appearance'] })
    }
    const preference = window.matchMedia('(prefers-color-scheme: dark)')
    preference.addEventListener('change', refreshTheme)
    const resize = new ResizeObserver(() => table.resize())
    resize.observe(element)
    let active = true
    void document.fonts.ready.then(() => { if (active) table.renderWithRecreateCells() })
    return () => {
      active = false
      resize.disconnect()
      observer.disconnect()
      preference.removeEventListener('change', refreshTheme)
      instance.current = null
      table.release()
    }
  }, [Grid])

  useLayoutEffect(() => { if (headers) instance.current?.updateColumns(headers) }, [Grid, headers])
  useLayoutEffect(() => {
    const order = sort?.direction === 'ascending' ? 'asc' : 'desc'
    instance.current?.setRecords(records)
    instance.current?.updateSortState(sort ? { field: sort.column, order } : null, false)
  }, [Grid, records, sort])

  return <div className="overflow-hidden rounded-lg border bg-card">
    <div ref={host} data-testid="table-grid-view" role="region" aria-label={caption} className="w-full bg-card font-sans text-foreground"
      style={{ height: Math.min(480, headerHeight + rows.length * rowHeight) }} />
  </div>
}
