export interface PageLink { href: string; label: string; target?: string }
export interface HeaderProps {
  brand?: string
  brandHref: string
  links: readonly PageLink[]
  navLabel: string
  activeHref?: string
  collapsible?: boolean
  menuLabel?: string
  sticky?: boolean
  testPrefix?: string
}
export interface FooterProps {
  brand?: string
  navLabel: string
  legal?: string
  description?: string
  variant?: 'compact' | 'grouped'
  groups?: readonly { heading: string; links: readonly PageLink[] }[]
  utilityLinks?: readonly PageLink[]
  testPrefix?: string
}
export interface ShellDestination<Id extends string = string> { id: Id; label: string }

export interface AuthCardProps {
  title?: string
  subtitle?: string
  eyebrow?: string
  oauthDividerLabel?: string
  headingLevel?: 1 | 2 | 3
  maxWidth?: string
  centered?: boolean
}

export interface AuthLayoutProps {
  as?: 'main' | 'div' | 'section'
}
