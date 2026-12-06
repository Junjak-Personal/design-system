import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { SearchField } from '../forms/search-field'
import { AdaptiveDialog } from '../layout/adaptive-dialog'
import { Button } from '../ui/button'
import { useLocale } from '../../locale'

export type PaletteCommand = { id: string; label: string; keywords?: readonly string[] } & (
  | { kind: 'action'; onSelect: () => void }
  | { kind: 'link'; href: string; target?: '_self' | '_top' }
)

const copy = {
  ko: { search: '명령 검색', submit: '검색', clear: '검색 초기화', close: '닫기', empty: '일치하는 명령이 없습니다.' },
  en: { search: 'Search commands', submit: 'Search', clear: 'Clear search', close: 'Close', empty: 'No matching commands.' },
  ja: { search: 'コマンドを検索', submit: '検索', clear: '検索をクリア', close: '閉じる', empty: '一致するコマンドがありません。' },
}

export function CommandPalette({ label, commands, shortcut = false }: {
  label: string; commands: readonly PaletteCommand[]; shortcut?: boolean
}) {
  const locale = useLocale()
  const text = copy[locale]
  const [open, setOpen] = useState(false)
  const [searchInput, setSearchInput] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const field = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLUListElement>(null)
  const query = appliedQuery.toLocaleLowerCase(locale)
  const matches = commands.filter(command => [command.label, ...(command.keywords ?? [])]
    .some(term => term.toLocaleLowerCase(locale).includes(query)))

  function show() {
    setSearchInput('')
    setAppliedQuery('')
    setOpen(true)
  }

  useEffect(() => {
    if (!shortcut) return
    function keydown(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey ||
        !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || document.querySelector('dialog[open]')) return
      event.preventDefault()
      show()
    }
    document.addEventListener('keydown', keydown)
    return () => document.removeEventListener('keydown', keydown)
  }, [shortcut])

  useLayoutEffect(() => { if (open) field.current?.focus() }, [open])

  function move(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing || !['ArrowUp', 'ArrowDown'].includes(event.key)) return
    const buttons = Array.from(results.current?.querySelectorAll<HTMLElement>('button, a') ?? [])
    if (!buttons.length) return
    const index = buttons.findIndex(button => button === document.activeElement)
    if (document.activeElement !== field.current && index === -1) return
    event.preventDefault()
    const offset = event.key === 'ArrowDown' ? 1 : -1
    const next = index === -1 ? (offset > 0 ? 0 : buttons.length - 1) : (index + offset + buttons.length) % buttons.length
    buttons[next].focus()
  }

  return <>
    <Button variant="outline" onClick={show} aria-haspopup="dialog" data-testid="command-palette-open">
      {label}{shortcut && <kbd className="rounded border bg-muted px-1 text-xs">Ctrl / ⌘ K</kbd>}
    </Button>
    <AdaptiveDialog open={open} onOpenChange={setOpen} title={label} closeLabel={text.close} variant="dialog">
      <div onKeyDown={move} className="grid gap-3">
        <SearchField name="command" inputRef={field} label={text.search} clearLabel={text.clear} submitLabel={text.submit}
          searchInput={searchInput} appliedQuery={appliedQuery} onSearchInputChange={setSearchInput} onSearch={setAppliedQuery} />
        {matches.length ? <ul ref={results} className="grid max-h-64 gap-1 overflow-auto p-1">
          {matches.map((command, index) => <li key={command.id}>
            {command.kind === 'link' ? <Button asChild variant="outline" className="w-full justify-start">
              <a href={command.href} target={command.target} data-testid={'command-result-open-' + index}
                onClick={() => setOpen(false)}>{command.label}</a>
            </Button> : <Button variant="outline" className="w-full justify-start" data-testid={'command-result-run-' + index}
              onClick={() => { setOpen(false); command.onSelect() }}>{command.label}</Button>}
          </li>)}
        </ul> : <p role="status" className="py-3 text-sm text-muted-foreground">{text.empty}</p>}
      </div>
    </AdaptiveDialog>
  </>
}
