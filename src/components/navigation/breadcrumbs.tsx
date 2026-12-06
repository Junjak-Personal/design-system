import { Icon } from '@iconify/react'
import chevron from '@iconify-icons/material-symbols/chevron-right'
import type { PageLink } from '../layout/page-layout'

export function Breadcrumbs({ label, ancestors, current }: {
  label: string
  ancestors: readonly PageLink[]
  current: string
}) {
  return <nav aria-label={label}>
    <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm leading-relaxed">
      {ancestors.map((link, index) => <li key={link.href} className="inline-flex min-w-0 max-w-full items-center gap-1">
        <a href={link.href} target={link.target} rel={link.target === '_blank' ? 'noopener noreferrer' : undefined}
          className="inline-flex min-h-8 min-w-0 items-center rounded-sm px-1 text-muted-foreground underline decoration-transparent underline-offset-4 [overflow-wrap:anywhere] hover:text-foreground hover:decoration-current focus-visible:outline-2 focus-visible:outline-ring"
          data-testid={'breadcrumbs-ancestor-open-' + index}>{link.label}</a>
        <Icon icon={chevron} aria-hidden="true" className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
      </li>)}
      <li className="min-w-0 max-w-full px-1 font-medium text-foreground [overflow-wrap:anywhere]">
        <span aria-current="page">{current}</span>
      </li>
    </ol>
  </nav>
}
