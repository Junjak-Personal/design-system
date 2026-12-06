import { useId, useRef, useState } from 'react'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Tag } from './tag'
import { tagCopy } from './copy'

type TagFeedback = { kind: 'added' | 'removed' | 'duplicate'; tag: string }
function comparisonKey(tag: string) {
  return tag.trim().normalize('NFC').toLowerCase()
}

export function TagInput({ label, value, onValueChange, name, placeholder, disabled = false }: {
  label: string
  value: readonly string[]
  onValueChange: (tags: string[]) => void
  name?: string
  placeholder?: string
  disabled?: boolean
}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const copy = tagCopy[useLocale()]
  const [draft, setDraft] = useState('')
  const [feedback, setFeedback] = useState<TagFeedback | null>(null)

  function addTag() {
    const tag = draft.trim()
    if (!tag || disabled) return
    const key = comparisonKey(tag)
    if (value.some(existing => comparisonKey(existing) === key)) {
      setFeedback({ kind: 'duplicate', tag })
    } else {
      onValueChange([...value, tag])
      setDraft('')
      setFeedback({ kind: 'added', tag })
    }
    input.current?.focus()
  }

  function removeTag(index: number) {
    onValueChange(value.filter((_, position) => position !== index))
    setFeedback({ kind: 'removed', tag: value[index] })
    input.current?.focus()
  }

  const duplicate = feedback?.kind === 'duplicate'
  return <div className="grid min-w-0 gap-2">
    <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
    {value.length > 0 && <ul aria-label={label} className="flex flex-wrap items-center gap-1.5">
      {value.map((tag, index) => <li key={tag + '-' + index} className="min-w-0 max-w-full">
        <Tag label={tag} onRemove={() => removeTag(index)} disabled={disabled} removeTestId={'tags-item-remove-' + index} />
        {name && <input type="hidden" name={name} value={tag} disabled={disabled} />}
      </li>)}
    </ul>}
    <div className="flex items-center gap-2">
      <Input id={id} ref={input} type="text" enterKeyHint="enter" autoComplete="off"
        className="min-h-11 bg-muted" value={draft} placeholder={placeholder} disabled={disabled}
        aria-invalid={duplicate || undefined} aria-describedby={duplicate ? id + '-status' : undefined}
        onChange={event => { setDraft(event.target.value); setFeedback(null) }} data-testid="tags-draft-input"
        onKeyDown={event => {
          if (event.key === 'Enter') {
            if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
            event.preventDefault()
            if (!event.repeat) addTag()
          } else if (event.key === 'Backspace' && !draft && value.length && !event.repeat &&
            !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
            event.preventDefault()
            removeTag(value.length - 1)
          }
        }} />
      <Button type="button" className="min-h-11" disabled={disabled || !draft.trim()} onClick={addTag}
        data-testid="tags-draft-add">{copy.add}</Button>
    </div>
    <p id={id + '-status'} role="status" aria-atomic="true" className={duplicate ? 'text-sm text-destructive' : 'sr-only'}>
      {feedback && copy[feedback.kind](feedback.tag)}
    </p>
  </div>
}
