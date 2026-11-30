import { useId, type ReactNode } from 'react'

export interface DetailSectionProps {
  title: string
  children: ReactNode
  action?: ReactNode
}

export function DetailSection({ title, children, action }: DetailSectionProps) {
  const headingId = useId()
  return <section aria-labelledby={headingId} className="min-w-0 border-t border-border py-5">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 id={headingId} className="text-sm font-semibold text-muted-foreground">{title}</h2>
      {action}
    </div>
    {children}
  </section>
}
