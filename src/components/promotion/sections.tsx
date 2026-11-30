import type { ComponentProps, ReactNode } from 'react'
import { FooterFrame, HeaderFrame, type FooterProps, type HeaderProps, type PageLink } from '../layout/page-layout'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { ScrollReveal } from '../motion'
import styles from './promotion.module.css'

export type PromotionLink = PageLink
type SectionProps = Omit<ComponentProps<'section'>, 'children'>
type Heading = { heading: ReactNode; description: ReactNode }

export function PromotionHeader(props: HeaderProps) {
  return <HeaderFrame sticky {...props} testPrefix="promotion" />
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

export function PromotionFeature({ heading, description, label, media, mediaPosition = 'end', reveal = false, className, ...props }:
  SectionProps & Heading & { label?: ReactNode; media: ReactNode; mediaPosition?: 'start' | 'end'; reveal?: boolean }) {
  const Block = reveal ? ScrollReveal : 'div'
  return (
    <section {...props} className={cn(styles.feature, className)} data-media-position={mediaPosition}>
      <Block className={styles.featureCopy}>
        {label && <p className={styles.label}>{label}</p>}
        <h2>{heading}</h2>
        <div className={styles.description}>{description}</div>
      </Block>
      <Block className={styles.featureMedia} {...(reveal && { delayStep: 1 as const })}>{media}</Block>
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

export function PromotionFooter(props: Exclude<FooterProps, { variant: 'compact' }>) {
  return <FooterFrame {...props} testPrefix="promotion-footer" />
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
