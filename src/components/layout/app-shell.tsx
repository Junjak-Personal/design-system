import { useId, type ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { SkipLink } from './skip-link'
import styles from './layout.module.css'

export interface ShellDestination<Id extends string = string> {
  id: Id
  label: string
  icon: ReactNode
}

interface AppShellProps<Id extends string> {
  brand: ReactNode
  navigationLabel: string
  items: readonly ShellDestination<Id>[]
  active: NoInfer<Id>
  onNavigate: (id: Id) => void
  header: ReactNode
  children: ReactNode
  className?: string
  skipLabel?: string
}

export function AppShell<Id extends string>({ brand, navigationLabel, items, active, onNavigate, header, children, className, skipLabel }: AppShellProps<Id>) {
  const mainId = useId()
  return (
    <div className={cn(styles.shell, className)}>
      <SkipLink targetId={mainId} label={skipLabel} />
      <div className={styles.frame}>
        <nav aria-label={navigationLabel} className={styles.nav}>
          <div className={styles.brand}>{brand}</div>
          <div className={styles.items}>
            {items.map(item => (
              <Button key={item.id} type="button" variant={active === item.id ? 'default' : 'outline'}
                aria-current={active === item.id ? 'page' : undefined}
                title={item.label} aria-label={item.label} data-testid={`shell-nav-open-${item.id}`}
                className={styles.destination} onClick={() => onNavigate(item.id)}>
                <span aria-hidden="true" className="grid shrink-0 place-items-center">{item.icon}</span>
                <span className={styles.label}>{item.label}</span>
              </Button>
            ))}
          </div>
        </nav>
        <main id={mainId} tabIndex={-1} className={styles.main}>
          {header}
          {children}
        </main>
      </div>
    </div>
  )
}

export function AppHeader({ title, description, leading, actions }: {
  title: string
  description?: ReactNode
  leading?: ReactNode
  actions?: ReactNode
}) {
  return (
    <header className="flex min-w-0 flex-wrap items-center gap-3 border-b border-border px-5 py-4">
      {leading}
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl leading-tight font-bold">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="ms-auto flex flex-wrap justify-end gap-2">{actions}</div>}
    </header>
  )
}

export function ActionBar({ primary, secondary, position = 'inline' }: {
  primary: ReactNode
  secondary?: ReactNode
  position?: 'inline' | 'sticky'
}) {
  return (
    <footer className={cn('border-t border-border', position === 'sticky' && styles.stickyActions)}>
      <div className={cn('flex flex-wrap justify-end gap-2 px-5 py-4', position === 'sticky' && styles.actionGroup)}>
        {secondary}
        {primary}
      </div>
    </footer>
  )
}
