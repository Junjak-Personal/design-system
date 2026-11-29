import type { ComponentProps, CSSProperties } from 'react'
import { LocaleContext, useLocale, type Locale } from '../locale'
import { cn } from '../lib/utils'

export type DesignBrand = {
  primary: string
  onPrimary: string
  accent: { light: string; dark: string }
}

type ThemeVariables = CSSProperties & {
  '--ds-brand-primary'?: string
  '--ds-brand-on-primary'?: string
  '--ds-brand-accent-light'?: string
  '--ds-brand-accent-dark'?: string
}

export function DesignTheme({ appearance = 'system', brand, locale, className, style, children, ...props }:
  Omit<ComponentProps<'div'>, 'lang'> & {
    appearance?: 'system' | 'light' | 'dark'
    brand?: DesignBrand
    locale?: Locale
  }) {
  const inheritedLocale = useLocale()
  const language = locale ?? inheritedLocale
  const variables: ThemeVariables = brand ? {
    '--ds-brand-primary': brand.primary,
    '--ds-brand-on-primary': brand.onPrimary,
    '--ds-brand-accent-light': brand.accent.light,
    '--ds-brand-accent-dark': brand.accent.dark,
    ...style,
  } : { ...style }
  return <LocaleContext.Provider value={language}>
    <div {...props} lang={language} data-appearance={appearance} className={cn('ds-theme', className)} style={variables}>{children}</div>
  </LocaleContext.Provider>
}
