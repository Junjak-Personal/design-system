export interface AccordionItem { id: string; title: string; content?: string }
export interface AccordionProps { label: string; items: readonly AccordionItem[]; mode?: 'multiple' | 'single' }
export type ProgressBarProps = { label: string } & ({ value: number; max?: number } | { value?: never; max?: never })
