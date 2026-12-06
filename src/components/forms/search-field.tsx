import { useId, type Ref } from 'react'
import { Icon } from '@iconify/react'
import clear from '@iconify-icons/material-symbols/close-rounded'
import search from '@iconify-icons/material-symbols/search-rounded'
import { Input } from '../ui/input'
import { Button } from '../ui/button'

/** Draft edits and committed queries have separate owners. Reset clears both. */
export function SearchField({ name = 'query', label, clearLabel, submitLabel, placeholder, searchInput, appliedQuery, hideLabel, inputRef,
  onSearchInputChange, onSearch,
}: {
  inputRef?: Ref<HTMLInputElement>
  name?: string
  label: string
  clearLabel: string
  submitLabel: string
  hideLabel?: boolean
  appliedQuery?: string
  placeholder?: string
  searchInput: string
  onSearchInputChange: (value: string) => void
  onSearch: (query: string) => void
}) {
  const id = useId()
  return (
    <search aria-label={label}>
      <form className="grid gap-2" onSubmit={event => { event.preventDefault(); onSearch(searchInput.trim()) }}
        onReset={event => { event.preventDefault(); onSearchInputChange(''); onSearch(''); event.currentTarget.querySelector('input')?.focus() }}>
        <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-sm font-medium'}>{label}</label>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Icon aria-hidden="true" icon={search} className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input ref={inputRef} id={id} name={name} type="text" inputMode="search" enterKeyHint="search" placeholder={placeholder}
              autoCapitalize="none" autoCorrect="off" spellCheck={false} value={searchInput} onChange={event => onSearchInputChange(event.target.value)}
              className="min-h-11 border-input bg-card ps-10 pe-11 shadow-none" data-testid={'search-' + name + '-input'} />
            {(!!searchInput || appliedQuery !== '') && <Button type="reset" size="icon-sm" variant="ghost"
              className="absolute end-1.5 top-1/2 -translate-y-1/2 rounded-full border-transparent bg-secondary text-muted-foreground"
              aria-label={clearLabel} title={clearLabel} data-testid={'search-' + name + '-reset'}>
              <Icon icon={clear} aria-hidden="true" />
            </Button>}
          </div>
          <Button type="submit" className="min-h-11" data-testid={'search-' + name + '-submit'}>{submitLabel}</Button>
        </div>
      </form>
    </search>
  )
}
