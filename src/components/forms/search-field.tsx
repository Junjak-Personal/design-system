import { useId } from 'react'
import { Icon } from '@iconify/react'
import clear from '@iconify-icons/material-symbols/close-rounded'
import search from '@iconify-icons/material-symbols/search-rounded'
import { Input } from '../ui/input'
import { Button } from '../ui/button'

/** Draft edits and committed queries have separate owners. Reset clears both. */
export function SearchField({ name = 'query', label, clearLabel, submitLabel, placeholder, searchInput,
  onSearchInputChange, onSearch,
}: {
  name?: string
  label: string
  clearLabel: string
  submitLabel: string
  placeholder?: string
  searchInput: string
  onSearchInputChange: (value: string) => void
  onSearch: (query: string) => void
}) {
  const id = useId()
  return (
    <search aria-label={label}>
      <form className="grid gap-2" onSubmit={event => { event.preventDefault(); onSearch(searchInput.trim()) }}
        onReset={event => { event.preventDefault(); onSearchInputChange(''); onSearch('') }}>
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Icon aria-hidden="true" icon={search} className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input id={id} name={name} type="text" inputMode="search" enterKeyHint="search" placeholder={placeholder}
              autoCapitalize="none" autoCorrect="off" spellCheck={false} value={searchInput} onChange={event => onSearchInputChange(event.target.value)}
              className="min-h-11 bg-secondary ps-10" data-testid={'search-' + name + '-input'} />
          </div>
          <Button type="reset" size="icon" variant="outline" className="size-11" aria-label={clearLabel} title={clearLabel} data-testid={'search-' + name + '-reset'}>
            <Icon icon={clear} aria-hidden="true" />
          </Button>
          <Button type="submit" className="min-h-11" data-testid={'search-' + name + '-submit'}>{submitLabel}</Button>
        </div>
      </form>
    </search>
  )
}
