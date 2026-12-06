import { useEffect, useId, useRef, useState } from 'react'
import { useLocale } from '../../locale'
import { Input } from '../ui/input'

const labels = {
  ko: { invalid: '6자리 HEX 색상을 입력하세요.', palette: '추천 색상' },
  en: { invalid: 'Enter a six-digit HEX color.', palette: 'Suggested colors' },
  ja: { invalid: '6桁の HEX カラーを入力してください。', palette: 'おすすめの色' },
}
function normalizeHex(text: string) {
  const hex = text.trim().replace(/^#/, '')
  return /^[a-f\d]{6}$/i.test(hex) ? '#' + hex.toLowerCase() : null
}

export function ColorField({ name, label, value, onValueChange, disabled, swatches = [], testPrefix = 'form' }: {
  name: string; label: string; value: string; onValueChange: (color: string) => void
  disabled?: boolean; swatches?: readonly string[]; testPrefix?: string
}) {
  const [draft, setDraft] = useState<{ text: string; base: string } | null>(null)
  const text = draft?.base === value ? draft.text : value
  const invalid = !normalizeHex(text)
  const copy = labels[useLocale()]
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const form = field.current?.form
    const reset = (event: Event) => queueMicrotask(() => { if (!event.defaultPrevented) setDraft(null) })
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [])
  const colors = [...new Set(swatches.map(normalizeHex).filter(color => color !== null))]
  function select(color: string) {
    setDraft(null)
    onValueChange(color)
  }
  return <div className="grid min-w-0 gap-2">
    <label htmlFor={id} className="text-sm font-medium">{label}</label>
    <div className="flex items-center gap-2">
      <Input type="color" name={name} value={value} aria-label={label} disabled={disabled} data-testid={testPrefix + '-' + name + '-pick'}
        onChange={event => select(event.currentTarget.value)} className="shrink-0" />
      <Input ref={field} id={id} value={text} disabled={disabled} required pattern={'\\s*#?[a-fA-F0-9]{6}\\s*'} data-testid={testPrefix + '-' + name + '-input'}
        autoComplete="off" spellCheck={false} aria-invalid={invalid || undefined} aria-describedby={invalid ? id + '-error' : undefined}
        className="font-mono" onChange={event => {
          const next = event.currentTarget.value
          const hex = normalizeHex(next)
          setDraft({ text: next, base: hex ?? value })
          if (hex) onValueChange(hex)
        }} onBlur={() => { if (!invalid) setDraft(null) }} />
    </div>
    {invalid && <p id={id + '-error'} className="text-sm text-destructive">{copy.invalid}</p>}
    {colors.length > 0 && <div role="group" aria-label={copy.palette} className="flex flex-wrap gap-1">
      {colors.map((color, i) => <button key={color} type="button" aria-label={color} title={color} aria-pressed={color === value.toLowerCase()}
        disabled={disabled} data-testid={testPrefix + '-' + name + '-swatch-' + i} onClick={() => select(color)}
        className="grid size-9 place-items-center rounded-md border bg-card aria-pressed:border-ring aria-pressed:ring-1 aria-pressed:ring-ring">
        <span aria-hidden="true" className="size-5 rounded-full border" style={{ backgroundColor: color }} />
      </button>)}
    </div>}
  </div>
}
