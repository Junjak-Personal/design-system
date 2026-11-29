import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import styles from './promotion.module.css'

export type PromotionLink = Pick<ComponentProps<'a'>, 'target'> & { href: string; label: string }
type SectionProps = Omit<ComponentProps<'section'>, 'children'>
type Heading = { heading: ReactNode; description: ReactNode }

function NavLink({ link, testId }: { link: PromotionLink; testId: string }) {
  return <a href={link.href} target={link.target} rel={link.target === '_blank' ? 'noopener noreferrer' : undefined}
    data-testid={testId}>{link.label}</a>
}

export function PromotionHeader({ brand, brandHref, links, navLabel, action, className, ...props }:
  Omit<ComponentProps<'header'>, 'children'> & {
    brand: ReactNode; brandHref: string; links: readonly PromotionLink[]; navLabel: string; action?: ReactNode
  }) {
  return (
    <header {...props} className={cn(styles.header, className)}>
      <div className={styles.headerInner}>
        <a href={brandHref} className={styles.brand} data-testid="promotion-brand-open">{brand}</a>
        {links.length > 0 && <nav aria-label={navLabel} className={styles.navigation}>
          {links.map((link, index) => <NavLink key={link.href} link={link} testId={`promotion-section-open-${index}`} />)}
        </nav>}
        {action}
      </div>
    </header>
  )
}

export function PromotionHero({ heading, description, mark, actions, media, mediaWidth = 'phone', className, ...props }:
  SectionProps & Heading & { mark?: ReactNode; actions?: ReactNode; media?: ReactNode; mediaWidth?: 'phone' | 'wide' }) {
  return (
    <section {...props} className={cn(styles.hero, className)}>
      {mark && <div className={styles.mark}>{mark}</div>}
      <h1>{heading}</h1>
      <div className={styles.lead}>{description}</div>
      {actions && <div className={styles.actions}>{actions}</div>}
      {media && <div className={styles.heroMedia} data-width={mediaWidth}>{media}</div>}
    </section>
  )
}

export function PromotionFeature({ heading, description, label, media, mediaPosition = 'end', className, ...props }:
  SectionProps & Heading & { label?: ReactNode; media: ReactNode; mediaPosition?: 'start' | 'end' }) {
  return (
    <section {...props} className={cn(styles.feature, className)} data-media-position={mediaPosition}>
      <div className={styles.featureCopy}>
        {label && <p className={styles.label}>{label}</p>}
        <h2>{heading}</h2>
        <div className={styles.description}>{description}</div>
      </div>
      <div className={styles.featureMedia}>{media}</div>
    </section>
  )
}

export function PromotionCta({ heading, description, actions, className, ...props }:
  SectionProps & { heading: ReactNode; description?: ReactNode; actions: ReactNode }) {
  return (
    <section {...props} className={cn(styles.cta, className)}>
      <h2>{heading}</h2>
      {description && <div className={styles.lead}>{description}</div>}
      <div className={styles.actions}>{actions}</div>
    </section>
  )
}

export function PromotionFooter({ brand, description, groups, navLabel, legal, className, ...props }:
  Omit<ComponentProps<'footer'>, 'children'> & {
    brand: ReactNode; description?: ReactNode; groups: readonly { heading: string; links: readonly PromotionLink[] }[]
    navLabel: string; legal?: ReactNode
  }) {
  return (
    <footer {...props} className={cn(styles.footer, className)}>
      <div className={styles.footerContent}>
        <div><div className={styles.brand}>{brand}</div>{description && <p className={styles.footerDescription}>{description}</p>}</div>
        <nav aria-label={navLabel} className={styles.groupList}>
          {groups.map((group, groupIndex) => (
            <div key={group.heading}>
              <h2>{group.heading}</h2>
              <ul>{group.links.map((link, linkIndex) => (
                <li key={link.href}><NavLink link={link} testId={`promotion-footer-open-${groupIndex}-${linkIndex}`} /></li>
              ))}</ul>
            </div>
          ))}
        </nav>
      </div>
      {legal && <div className={styles.legal}>{legal}</div>}
    </footer>
  )
}

export function DeviceFrame({ variant = 'phone', children, className, ...props }:
  ComponentProps<'div'> & { variant?: 'phone' | 'window' }) {
  return (
    <div {...props} data-variant={variant} className={cn(styles.frame, className)}>
      {variant === 'window' && <div className={styles.windowBar} aria-hidden="true"><i /><i /><i /></div>}
      <div className={styles.screen}>{children}</div>
    </div>
  )
}

export function PromotionDownloadLink({ icon, caption, label, className, target, rel, ...props }:
  Omit<ComponentProps<'a'>, 'children'> & { href: string; icon: ReactNode; caption: string; label: string }) {
  return (
    <Button asChild variant="outline" className={cn(styles.downloadLink, className)}>
      <a {...props} target={target} rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}>
        <span aria-hidden="true" className={styles.downloadIcon}>{icon}</span>
        <span className="flex flex-col items-start">
          <span className={styles.downloadCaption}>{caption}</span>
          <span className={styles.downloadLabel}>{label}</span>
        </span>
      </a>
    </Button>
  )
}
