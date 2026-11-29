import { describe, expect, it } from 'vite-plus/test'
import { pageRange, sortRows, type DataColumn } from './table-model'

const rows = [{ id: 'Part 10', count: 20 }, { id: 'Part 2', count: 3 }, { id: 'Part 1', count: 20 }]
const columns: DataColumn<(typeof rows)[number]>[] = [
  { id: 'id', heading: 'Title', accessor: row => row.id, sortable: true },
  { id: 'count', heading: 'Count', accessor: row => row.count, sortable: true },
  { id: 'preview', heading: 'Preview', render: row => row.id },
]
describe('data table sorting', () => {
  it('sorts raw numeric values, keeps tied rows stable and leaves the caller’s array intact', () => {
    expect(sortRows(rows, columns, { column: 'count', direction: 'descending' }, 'en').map(row => row.id)).toEqual(['Part 10', 'Part 1', 'Part 2'])
    expect(rows.map(row => row.id)).toEqual(['Part 10', 'Part 2', 'Part 1'])
  })
  it('orders numbered titles naturally', () => {
    expect(sortRows(rows, columns, { column: 'id', direction: 'ascending' }, 'en').map(row => row.id)).toEqual(['Part 1', 'Part 2', 'Part 10'])
  })
  it('preserves the input when a previously sorted column is no longer available', () => {
    expect(sortRows(rows, columns, { column: 'preview', direction: 'ascending' }, 'en')).toBe(rows)
  })
})
describe('pagination bounds', () => {
  it('keeps the last partial page after rows shrink', () => {
    expect(pageRange(11, 7, 5)).toMatchObject({ current: 3, pages: 3, start: 10, end: 11 })
  })
  it('has no displayed range when the list is empty', () => {
    expect(pageRange(0, 2, 5)).toMatchObject({ current: 1, pages: 1, start: 0, end: 0 })
  })
  it('handles non-finite and negative numeric inputs', () => {
    expect(pageRange(Infinity, NaN, -1)).toEqual({ current: 1, pages: 1, start: 0, end: 0, size: 1, count: 0 })
  })
})
