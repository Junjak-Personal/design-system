import { useLayoutEffect, useSyncExternalStore, type ComponentProps, type ReactNode } from 'react'
import { DocsContainer } from '@storybook/addon-docs/blocks'
import { themes } from 'storybook/theming'
import type { Preview } from '@storybook/react-vite'
import { LocaleContext, type Locale } from '../src/locale'
import '../src/styles/theme.css'

const darkPreference = '(prefers-color-scheme: dark)'

function subscribeToSystemTheme(notify: () => void) {
  const media = window.matchMedia(darkPreference)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}

function useCatalogDarkMode(theme: string) {
  const prefersDark = useSyncExternalStore(subscribeToSystemTheme, () => window.matchMedia(darkPreference).matches, () => false)
  return theme === 'dark' || (theme === 'system' && prefersDark)
}

function CatalogDocs({ context, ...props }: ComponentProps<typeof DocsContainer>) {
  const story = context.componentStories()[0]
  const theme = story ? context.getStoryContext(story).globals.theme : 'system'
  const dark = useCatalogDarkMode(theme)
  return <DocsContainer {...props} context={context} theme={dark ? themes.dark : themes.light} />
}

function CatalogSettings({ locale, theme, children }: { locale: Locale; theme: string; children: ReactNode }) {
  const dark = useCatalogDarkMode(theme)
  useLayoutEffect(() => {
    const root = document.documentElement
    document.getElementById('storybook-root')?.setAttribute('data-ds-controls', '')
    root.lang = locale
    root.classList.toggle('dark', dark)
    root.classList.toggle('light', !dark)
  }, [locale, dark])
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

const preview: Preview = {
  globalTypes: {
    locale: { toolbar: { title: 'Language', icon: 'globe', dynamicTitle: true, items: [
      { value: 'ko', title: '한국어' }, { value: 'en', title: 'English' }, { value: 'ja', title: '日本語' },
    ] } },
    theme: { toolbar: { title: 'Theme', icon: 'contrast', dynamicTitle: true, items: [
      { value: 'system', title: 'System' }, { value: 'light', title: 'Light' }, { value: 'dark', title: 'Dark' },
    ] } },
  },
  initialGlobals: { locale: 'ko', theme: 'system' },
  decorators: [(Story, { globals }) => (
    <CatalogSettings locale={globals.locale === 'ja' || globals.locale === 'en' ? globals.locale : 'ko'} theme={globals.theme}>
      <Story />
    </CatalogSettings>
  )],
  parameters: {
    layout: 'padded',
    docs: { container: CatalogDocs },
  },
}
export default preview
