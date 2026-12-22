import type { Component } from 'vue'

export interface TabItem<Value extends string = string> { value: Value; label: string; panel?: string; disabled?: boolean }
export type PaletteCommand = { id: string; label: string; keywords?: readonly string[] } & (
  | { kind: 'action'; onSelect: () => void }
  | { kind: 'link'; href: string; target?: '_self' | '_top' }
)

export type FooterNavRouteTarget =
  | string
  | {
      path?: string
      name?: string
      params?: Record<string, string | number>
      query?: Record<string, string | number | null | undefined>
      hash?: string
    }

export interface FooterNavItem {
  id: string
  label: string
  to?: FooterNavRouteTarget
  href?: string
  active?: boolean
  emphasis?: 'default' | 'primary'
  badge?: string | number
  disabled?: boolean
  ariaLabel?: string
  testId?: string
  target?: string
}

export interface AdaptiveFooterNavProps {
  items: readonly FooterNavItem[]
  navLabel?: string
  breakpoint?: number
  heightCssVar?: string | false
  mobilePosition?: 'fixed' | 'static'
  linkComponent?: string | Component
  testPrefix?: string
}
