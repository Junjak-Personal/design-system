export type ChoiceOption<Value extends string = string> = {
  value: Value
  label: string
  disabled?: boolean
}
