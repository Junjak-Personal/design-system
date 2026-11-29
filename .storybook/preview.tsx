import { useLayoutEffect, type ReactNode } from 'react'
import type { Preview } from '@storybook/react-vite'
import { LocaleContext, type Locale } from '../src/locale'
import '../src/styles/theme.css'

function CatalogSettings({ locale, theme, children }: { locale: Locale; theme: string; children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.lang = locale
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
    const applyTheme = () => root.classList.toggle('dark', theme === 'dark' || (theme === 'system' && systemTheme.matches))
    applyTheme()
    systemTheme.addEventListener('change', applyTheme)
    return () => systemTheme.removeEventListener('change', applyTheme)
  }, [locale, theme])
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
    options: { storySort: { method: 'alphabetical', order: ['시작하기', ['지금 버전'], 'Guidelines', 'UI', 'Examples', ['Landing', 'App', 'Desktop'], 'Foundation', 'Internal'] } },
  },
}
export default preview
