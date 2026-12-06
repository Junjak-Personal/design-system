import { useId, useSyncExternalStore, type ReactNode } from 'react'
import { AdaptiveDialog } from '../layout/adaptive-dialog'
import { compactSidebarQuery, resizeSidebar, sidebarResizeKey, sidebarSize, type WorkspaceSidebarProps } from './sidebar-model'
import styles from './sidebar.module.css'

function subscribeCompact(notify: () => void) {
  const query = window.matchMedia(compactSidebarQuery)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

export function WorkspaceSidebar({ children, header, footer, onOpenChange, onWidthChange, ...props }: WorkspaceSidebarProps & {
  children: ReactNode
  header?: ReactNode
  footer?: ReactNode
  onOpenChange: (open: boolean) => void
  onWidthChange?: (width: number) => void
}) {
  const id = useId()
  const compact = useSyncExternalStore(subscribeCompact, () => matchMedia(compactSidebarQuery).matches, () => false)
  const size = sidebarSize(props)
  const change = (width: number) => onWidthChange?.(Math.max(size.min, Math.min(size.max, width)))
  if (compact) return <div className={styles.compact}><AdaptiveDialog variant="dialog" open={props.open} onOpenChange={onOpenChange} title={props.label} closeLabel={props.closeLabel}
    footer={footer}>{header}<nav aria-label={props.label}>{children}</nav></AdaptiveDialog></div>
  return <aside id={id} aria-label={props.label} hidden={props.collapsed} style={{width:size.value}} className={styles.panel}>
    {header && <header className={styles.header}>{header}</header>}
    <nav className={styles.body} aria-label={props.label}>{children}</nav>
    {footer && <footer className={styles.footer}>{footer}</footer>}
    {onWidthChange && <div role="separator" aria-orientation="vertical" tabIndex={0} aria-label={props.resizeLabel}
      aria-controls={id} aria-valuemin={size.min} aria-valuemax={size.max} aria-valuenow={size.value}
      data-testid="sidebar-panel-resize" className={styles.resize}
      onPointerDown={e => resizeSidebar(e.nativeEvent, e.currentTarget, change)}
      onKeyDown={e => sidebarResizeKey(e.nativeEvent, e.currentTarget, size, change)} />}
  </aside>
}
