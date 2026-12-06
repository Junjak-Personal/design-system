import type { ComponentProps } from 'react'
import { Button } from './button'
import { Spinner } from './spinner'

type LoadingButtonProps = Omit<ComponentProps<'button'>, 'aria-busy' | 'aria-disabled'> & {
  variant?: Exclude<ComponentProps<typeof Button>['variant'], 'ghost'>
  size?: ComponentProps<typeof Button>['size']
  tone?: ComponentProps<typeof Button>['tone']
  loading: boolean
  loadingLabel: string
}

export function LoadingButton({ loading, loadingLabel, children, onClick, ...button }: LoadingButtonProps) {
  return <Button data-testid="loading-button-submit" {...button}
    aria-busy={loading || undefined} aria-disabled={loading || undefined}
    onClick={event => {
      if (loading) { event.preventDefault(); return }
      onClick?.(event)
    }}>
    {loading ? <><Spinner />{loadingLabel}</> : children}
  </Button>
}
