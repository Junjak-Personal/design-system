export interface TabItem<Value extends string = string> { value: Value; label: string; panel?: string; disabled?: boolean }
export type PaletteCommand = { id: string; label: string; keywords?: readonly string[] } & (
  | { kind: 'action'; onSelect: () => void }
  | { kind: 'link'; href: string; target?: '_self' | '_top' }
)
