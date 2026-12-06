import { computed, inject, provide, type ComputedRef, type InjectionKey, type Ref } from 'vue'

import type { Locale } from '../../../../src/lib/locale'
export type { Locale } from '../../../../src/lib/locale'
export type { DesignBrand } from '../../../../src/lib/design-brand'

const localeKey: InjectionKey<ComputedRef<Locale>> = Symbol('J-DS locale')

export function useLocale() {
  return inject(localeKey, () => computed<Locale>(() => 'ko'), true)
}

export function provideThemeLocale(locale: ComputedRef<Locale>) {
  provide(localeKey, locale)
}

const themeRootKey: InjectionKey<Readonly<Ref<HTMLElement | null>>> = Symbol('J-DS theme root')
export function provideThemeRoot(root: Readonly<Ref<HTMLElement | null>>) { provide(themeRootKey, root) }
export function useThemeRoot() { return inject(themeRootKey, undefined) }
