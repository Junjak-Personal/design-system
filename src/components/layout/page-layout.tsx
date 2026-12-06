import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import menu from '@iconify-icons/material-symbols/menu-rounded'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { SkipLink } from './skip-link'
import styles from './page-layout.module.css'

export type PageLink = Pick<ComponentProps<'a'>, 'target'> & { href: string; label: string }

function NavigationLink({ link, current, testId, onClick }: {
  link: PageLink; current?: boolean; testId: string; onClick?: () => void
}) {
  return <a href={link.href} target={link.target} rel={link.target === '_blank' ? 'noopener noreferrer' : undefined}
    aria-current={current ? 'page' : undefined} data-testid={testId} onClick={onClick}>{link.label}</a>
}

export type HeaderProps = Omit<ComponentProps<'header'>, 'children'> & {
  brand: ReactNode; brandHref: string; links: readonly PageLink[]; navLabel: string
  activeHref?: string; action?: ReactNode; menuLabel?: string; sticky?: boolean
}

export function Header(props: HeaderProps) {
  return <HeaderFrame {...props} menuLabel={props.menuLabel ?? props.navLabel} testPrefix="header" />
}

export function HeaderFrame({ brand, brandHref, links, navLabel, activeHref, action, menuLabel, sticky, className, testPrefix, ...props }:
  HeaderProps & { testPrefix: string }) {
  const id = useId()
  const header = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [compact, setCompact] = useState(false)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    const element = header.current
    if (!element || !menuLabel || !('popover' in HTMLElement.prototype)) return
    const update = () => setCompact(element.clientWidth < 640)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [menuLabel])

  return (
    <header {...props} data-sticky={sticky || undefined} className={cn(styles.header, className)}>
      <div ref={header} className={styles.headerInner}>
        <a href={brandHref} className={styles.brand} data-testid={testPrefix + '-brand-open'}>{brand}</a>
        {links.length > 0 && <nav aria-label={navLabel} className={styles.nav}>
          {compact && <Button variant="outline" size="icon" aria-label={menuLabel} title={menuLabel}
            popoverTarget={id} aria-controls={id} aria-expanded={open} data-testid={testPrefix + '-menu-toggle'}><Icon icon={menu} /></Button>}
          <ul ref={list} id={id} popover={compact ? 'auto' : undefined} className={styles.links}
            onToggle={event => setOpen(event.newState === 'open')}>
            {links.map((link, i) => <li key={link.href}><NavigationLink link={link} current={link.href === activeHref}
              testId={testPrefix + '-section-open-' + i} onClick={() => {
                if (compact) list.current?.hidePopover()
              }} /></li>)}
          </ul>
        </nav>}
        {action && <div className={styles.actions}>{action}</div>}
      </div>
    </header>
  )
}

type FooterBase = Omit<ComponentProps<'footer'>, 'children'> & {
  brand: ReactNode; navLabel: string; legal?: ReactNode; utilityLinks?: readonly PageLink[]; utility?: ReactNode
}
export type FooterProps = FooterBase & (
  | { variant: 'compact'; description?: never; groups?: never }
  | { variant?: 'grouped'; description?: ReactNode; groups: readonly { heading: string; links: readonly PageLink[] }[] }
)

export function Footer(props: FooterProps) {
  return <FooterFrame {...props} testPrefix="footer" />
}

export function FooterFrame({ brand, navLabel, legal, utility, utilityLinks = [], className, testPrefix, variant, description, groups, ...props }: FooterProps & { testPrefix: string }) {
  const utilities = (utilityLinks.length > 0 || utility) && <div className={styles.utility}>
    {utilityLinks.length > 0 && <nav aria-label={navLabel} className={styles.utility}>
      {utilityLinks.map((link, i) => <NavigationLink key={link.href} link={link} testId={testPrefix + '-utility-open-' + i} />)}
    </nav>}{utility}
  </div>
  if (variant === 'compact') {
    return <footer {...props} className={cn(styles.footer, styles.compact, className)}>
      <div className={styles.footerRow}><span className={styles.brand}>{brand}</span>{legal}
        {utilities}</div>
    </footer>
  }
  return <footer {...props} className={cn(styles.footer, className)}>
    <div className={styles.footerContent}>
      <div><div className={styles.brand}>{brand}</div>{description && <p className={styles.description}>{description}</p>}</div>
      {groups.length > 0 && <nav aria-label={navLabel} className={styles.groups}>{groups.map((group, i) =>
        <div key={group.heading}><h2>{group.heading}</h2><ul>{group.links.map((link, j) =>
          <li key={link.href}><NavigationLink link={link} testId={testPrefix + '-open-' + i + '-' + j} /></li>)}</ul></div>)}</nav>}
    </div>
    {(legal || utilities) && <div className={styles.legal}><span>{legal}</span>{utilities}</div>}
  </footer>
}

export function PageLayout({ header, footer, children, className, skipLabel, ...props }:
  ComponentProps<'div'> & { header: ReactNode; footer: ReactNode; skipLabel?: string }) {
  const mainId = useId()
  return <div {...props} className={cn(styles.page, className)}>
    <SkipLink targetId={mainId} label={skipLabel} />
    {header}<main id={mainId} tabIndex={-1} className={styles.content}>{children}</main>{footer}
  </div>
}
