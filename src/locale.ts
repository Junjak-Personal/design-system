import { createContext, useContext } from 'react'

export const localeNames = { ko: '한국어', en: 'English', ja: '日本語' } as const
export type Locale = keyof typeof localeNames
export const LocaleContext = createContext<Locale>('ko')
export function useLocale() {
  return useContext(LocaleContext)
}
