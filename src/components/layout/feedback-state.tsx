import { Icon } from '@iconify/react'
import empty from '@iconify-icons/material-symbols/inbox-outline'
import error from '@iconify-icons/material-symbols/error-outline'
import { Button } from '../ui/button'
import { Spinner } from '../ui/spinner'

type FeedbackProps = { title: string; description?: string } & (
  | { kind: 'loading' }
  | { kind: 'empty'; action?: { label: string; onClick: () => void } }
  | { kind: 'error'; retryLabel: string; onRetry: () => void }
)

export function FeedbackState(props: FeedbackProps) {
  return (
    <section className="grid justify-items-center gap-3 rounded-xl border border-border bg-card p-8 text-center text-card-foreground">
      {props.kind === 'loading'
        ? <Spinner className="size-6 text-accent-foreground" />
        : <Icon icon={props.kind === 'empty' ? empty : error} aria-hidden="true" className="size-7 text-muted-foreground" />}
      <div role={props.kind === 'error' ? 'alert' : 'status'}>
        <h2 className="font-semibold">{props.title}</h2>
        {props.description && <p className="mt-1 text-sm text-muted-foreground">{props.description}</p>}
      </div>
      {props.kind === 'error' && <Button type="button" variant="outline" data-testid="feedback-error-retry" onClick={props.onRetry}>{props.retryLabel}</Button>}
      {props.kind === 'empty' && props.action && <Button variant="outline" data-testid="feedback-empty-recover"
        onClick={props.action.onClick}>{props.action.label}</Button>}
    </section>
  )
}
