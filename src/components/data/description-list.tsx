import type { ReactNode } from 'react'

export function DescriptionList({ label, items }: { label: string; items: readonly { id: string; term: string; value: ReactNode }[] }) {
  return <dl aria-label={label} className="divide-y overflow-hidden rounded-lg border bg-card text-card-foreground">
    {items.map(item => <div key={item.id} className="grid min-w-0 gap-1 px-4 py-3 sm:grid-cols-[minmax(8rem,1fr)_3fr] sm:gap-4">
      <dt className="text-sm font-medium text-muted-foreground">{item.term}</dt>
      <dd className="min-w-0 break-words text-sm">{item.value}</dd>
    </div>)}
  </dl>
}
