type Option<Value extends string> = { value: Value; label: string; disabled?: boolean }

export function CheckboxList<Value extends string>({ name, label, options, value, onValueChange, selectAllLabel, emptyLabel, disabled }: {
  name: string
  label: string
  options: readonly Option<Value>[]
  value: readonly Value[]
  onValueChange: (selected: Value[]) => void
  selectAllLabel?: string
  emptyLabel: string
  disabled?: boolean
}) {
  const enabled = options.filter(option => !option.disabled).map(option => option.value)
  const selected = new Set(value)
  const selectedCount = enabled.filter(item => selected.has(item)).length
  const allSelected = enabled.length > 0 && selectedCount === enabled.length
  function change(items: readonly Value[], checked: boolean) {
    const updated = new Set(selected)
    for (const item of items) {
      if (checked) updated.add(item)
      else updated.delete(item)
    }
    onValueChange([...updated])
  }
  const rowStyle = 'flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50'
  return <fieldset disabled={disabled} className="min-w-0">
    <legend className="mb-2 text-sm font-semibold">{label}</legend>
    <div className="divide-y overflow-hidden rounded-md border bg-card">
      {selectAllLabel && options.length > 0 && <label className={rowStyle + ' bg-secondary font-medium'}>
        <input type="checkbox" checked={allSelected} disabled={enabled.length === 0} className="size-4 accent-primary"
          ref={element => { if (element) element.indeterminate = selectedCount > 0 && !allSelected }}
          data-testid={'checkbox-' + name + '-all'} onChange={event => change(enabled, event.currentTarget.checked)} />{selectAllLabel}
      </label>}
      {options.map((option,index) => <label key={option.value} className={rowStyle}>
        <input type="checkbox" name={name} value={option.value} disabled={option.disabled} checked={selected.has(option.value)}
          className="size-4 accent-primary" data-testid={'checkbox-' + name + '-select-' + index}
          onChange={event => change([option.value], event.currentTarget.checked)} />{option.label}
      </label>)}
      {!options.length && <p role="status" className="p-3 text-sm text-muted-foreground">{emptyLabel}</p>}
    </div>
  </fieldset>
}
