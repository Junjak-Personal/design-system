export interface FieldLabels {
  label: string
  description?: string
  error?: string
  id?: string
  name?: string
  required?: boolean
  disabled?: boolean
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling'
}

export interface ComboboxOption<Value extends string = string> {
  value: Value
  label: string
  disabled?: boolean
}

export interface ComboboxProps<Value extends string = string> {
  name?: string
  label: string
  placeholder: string
  options: readonly ComboboxOption<Value>[]
  disabled?: boolean
}

export interface CheckboxListProps<Value extends string = string> {
  name: string
  label: string
  options: readonly ComboboxOption<Value>[]
  emptyLabel: string
  selectAllLabel?: string
  disabled?: boolean
}

export type DateRange = { start: string; end: string }
