import type { ComponentProps, CSSProperties } from 'react'
import { LocaleContext, useLocale, type Locale } from '../locale'
import { cn } from '../lib/utils'

export type DesignBrand = {
  primary: string
  onPrimary: string
  secondary?: { background: string; foreground: string }
  accent: { light: string; dark: string }
}

type ThemeVariables = CSSProperties & {
  '--ds-brand-primary'?: string
  '--ds-brand-on-primary'?: string
  '--ds-brand-secondary'?: string
  '--ds-brand-on-secondary'?: string
  '--ds-radius-base'?: string
  '--ds-brand-accent-light'?: string
  '--ds-brand-accent-dark'?: string
}

export function DesignTheme({ appearance = 'system', brand, radius, locale, className, style, children, ...props }:
  Omit<ComponentProps<'div'>, 'lang'> & {
    appearance?: 'system' | 'light' | 'dark'
    brand?: DesignBrand
    /** Base control radius in pixels. Badge, card and dialog corners use the same scale. */
    radius?: number
    locale?: Locale
  }) {
  const inheritedLocale = useLocale()
  const language = locale ?? inheritedLocale
  const variables: ThemeVariables = {
    '--ds-brand-primary': brand?.primary,
    '--ds-brand-on-primary': brand?.onPrimary,
    '--ds-brand-secondary': brand?.secondary?.background,
    '--ds-brand-on-secondary': brand?.secondary?.foreground,
    '--ds-radius-base': radius === undefined ? undefined : Math.max(0, radius) + 'px',
    '--ds-brand-accent-light': brand?.accent.light,
    '--ds-brand-accent-dark': brand?.accent.dark,
    ...style,
  }
  return <LocaleContext.Provider value={language}>
    <div {...props} lang={language} data-appearance={appearance} className={cn('ds-theme', className)} style={variables}>{children}</div>
  </LocaleContext.Provider>
}
