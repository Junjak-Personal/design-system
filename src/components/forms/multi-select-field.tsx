import { useRef, type ComponentProps } from 'react'
import { Tag } from '../tags'
import { CheckboxList } from './checkbox-list'

export function MultiSelectField<Value extends string>({ editLabel, ...group }: ComponentProps<typeof CheckboxList<Value>> & { editLabel: string }) {
  const trigger = useRef<HTMLElement>(null)
  const selected = group.options.filter(option => group.value.includes(option.value))
  return <fieldset disabled={group.disabled} className="grid min-w-0 gap-2">
    <legend className="mb-2 text-sm font-medium">{group.label}</legend>
    {selected.length > 0 && <div className="flex flex-wrap gap-1.5">{selected.map((option, i) =>
      <Tag key={option.value} label={option.label} disabled={group.disabled || option.disabled}
        removeTestId={'multi-' + group.name + '-remove-' + i} onRemove={() => {
          group.onValueChange(group.value.filter(value => value !== option.value))
          trigger.current?.focus()
        }} />)}</div>}
    <details className="rounded-md border border-[var(--ds-field-border)] bg-card">
      <summary ref={trigger} className="cursor-pointer px-3 py-2.5 text-sm font-medium" data-testid={'multi-' + group.name + '-open'}>{editLabel}</summary>
      <div className="p-2 pt-0"><CheckboxList {...group} /></div>
    </details>
  </fieldset>
}
