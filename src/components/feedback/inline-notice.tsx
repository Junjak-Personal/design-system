import { Icon } from '@iconify/react'
import errorOutline from '@iconify-icons/material-symbols/error-outline'
import infoOutline from '@iconify-icons/material-symbols/info-outline'
import checkCircle from '@iconify-icons/material-symbols/check-circle-outline'
import { Button } from '../ui/button'

export type NoticeAction = { label: string; onClick: () => void }

const tones = {
  info: { icon: infoOutline, color: 'text-accent-foreground' },
  success: { icon: checkCircle, color: 'text-[var(--success)]' },
  error: { icon: errorOutline, color: 'text-destructive' },
}

export function InlineNotice({ tone = 'info', title, description, action }: {
  tone?: keyof typeof tones
  title: string
  description?: string
  action?: NoticeAction
}) {
  return <div className="flex min-w-0 flex-wrap items-start gap-x-3 gap-y-2 rounded-lg border border-border bg-card p-4 text-card-foreground">
    <Icon icon={tones[tone].icon} aria-hidden="true" className={'mt-0.5 size-5 shrink-0 ' + tones[tone].color} />
    <div role={tone === 'error' ? 'alert' : 'status'} aria-atomic="true" className="min-w-0 flex-[1_1_12rem] wrap-anywhere">
      <p className="font-semibold">{title}</p>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
    {action && <Button variant="outline" className="ms-auto h-auto min-h-9 max-w-full whitespace-normal wrap-anywhere"
      data-testid="notice-action-activate" onClick={action.onClick}>{action.label}</Button>}
  </div>
}
