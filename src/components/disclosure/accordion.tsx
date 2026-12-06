import { useId, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import expandMore from '@iconify-icons/material-symbols/expand-more'
import { cn } from '../../lib/utils'
import motion from '../motion/motion.module.css'

export interface AccordionItem {
  id: string
  title: string
  content: ReactNode
}

export interface AccordionProps {
  label: string
  items: readonly AccordionItem[]
  mode?: 'multiple' | 'single'
  className?: string
}

export function Accordion({ label, items, mode = 'multiple', className }: AccordionProps) {
  const groupId = useId()
  if (items.length === 0) return null

  return (
    <div role="group" aria-label={label} className={cn('divide-y divide-border rounded-lg border border-border bg-card text-card-foreground', className)}>
      {items.map((item, index) => (
        <details key={item.id} className={cn('group', motion.disclosure)} name={mode === 'single' ? groupId : undefined}>
          <summary data-testid={'accordion-item-toggle-' + index}
            className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md px-4 py-3 text-sm font-semibold hover:bg-muted focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
            <Icon icon={expandMore} aria-hidden="true"
              className="size-5 shrink-0 -rotate-90 text-muted-foreground group-open:rotate-0 rtl:rotate-90 rtl:group-open:rotate-0 motion-safe:transition-transform" />
            {item.title}
          </summary>
          <div className="min-w-0 px-4 pt-1 pb-4 text-sm leading-relaxed">{item.content}</div>
        </details>
      ))}
    </div>
  )
}
