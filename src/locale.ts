import { createContext, useContext } from 'react'

import type { Locale } from './lib/locale'
export { localeNames, type Locale } from './lib/locale'
export const LocaleContext = createContext<Locale>('ko')
export function useLocale() {
  return useContext(LocaleContext)
}
