import { Icon } from '@iconify/react'
import firstPage from '@iconify-icons/material-symbols/first-page'
import lastPage from '@iconify-icons/material-symbols/last-page'
import previous from '@iconify-icons/material-symbols/chevron-left'
import next from '@iconify-icons/material-symbols/chevron-right'
import { Button } from '../ui/button'
import { useLocale } from '../../locale'
import { dataLabels } from './copy'
import { pageRange } from './table-model'

export type PaginationOptions = {
  page: number
  pageSize: number
  pageSizes?: readonly number[]
  onChange: (page: number, pageSize: number) => void
}

export function Pagination({ total, page, pageSize, pageSizes, onChange }: PaginationOptions & { total: number }) {
  const copy = dataLabels[useLocale()]
  const { current, pages, count, size, start, end } = pageRange(total, page, pageSize)
  const sizes = pageSizes && [...new Set([...pageSizes.filter(item => Number.isSafeInteger(item) && item > 0), size])].sort((a, b) => a - b)
  const controls = [
    { id: 'first', icon: firstPage, label: copy.first, to: 1, disabled: current === 1 },
    { id: 'previous', icon: previous, label: copy.previous, to: current - 1, disabled: current === 1 },
    { id: 'next', icon: next, label: copy.next, to: current + 1, disabled: current === pages },
    { id: 'last', icon: lastPage, label: copy.last, to: pages, disabled: current === pages },
  ]
  return <nav aria-label={copy.nav} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
    <div className="flex flex-wrap items-center gap-3">
      <output className="tabular-nums text-muted-foreground">{count ? start + 1 : 0}–{end} / {count}</output>
      {sizes && <label className="flex items-center gap-2 text-muted-foreground">{copy.size}
        <select value={size} className="ds-control min-h-9 rounded-md border border-input bg-background px-2 text-foreground" data-testid="pagination-size-select"
          onChange={event => onChange(1, Number(event.currentTarget.value))}>{sizes.map(item => <option key={item}>{item}</option>)}</select>
      </label>}
    </div>
    <div className="ms-auto flex items-center gap-1">
      <span aria-current="page" className="me-1 whitespace-nowrap tabular-nums"><span className="sr-only">{copy.page} </span>{current} / {pages}</span>
      {controls.map(control => <Button key={control.id} size="icon-sm" variant="outline" disabled={control.disabled}
        onClick={() => onChange(control.to, size)} aria-label={control.label} title={control.label} data-testid={'pagination-page-' + control.id}>
        <Icon icon={control.icon} aria-hidden="true" />
      </Button>)}
    </div>
  </nav>
}
