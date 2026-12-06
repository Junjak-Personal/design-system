import { Icon } from '@iconify/react'
import android from '@iconify-icons/material-symbols/android'
import desktopMac from '@iconify-icons/material-symbols/desktop-mac-outline'
import phoneIphone from '@iconify-icons/material-symbols/phone-iphone'
import { DeviceFrame, PromotionDownloadLink, PromotionHero } from '../../components/promotion'
import type { Locale } from '../../locale'
import iconUrl from './assets/nivoca-icon.webp?no-inline'
import screenshotUrl from './assets/saved-words.webp?no-inline'
import styles from './landing.module.css'

import { appStores, heroText } from './landing-copy'

const storeIcons = { android, desktop: desktopMac, appstore: phoneIphone }

export function StoreBadge({ kind, locale, href, testId }: {
  kind: keyof typeof appStores
  locale: Locale
  href?: string
  testId?: string
}) {
  const store = appStores[kind]
  return (
    <PromotionDownloadLink icon={<Icon icon={storeIcons[kind]} width={26} height={26} />}
      href={href ?? store.href} caption={store.caption[locale]} label={store.name}
      target="_blank" lang={locale} data-testid={testId ?? `landing-${kind}-open`} />
  )
}

export function StoreLinks({ locale, placement = 'landing' }: { locale: Locale; placement?: 'landing' | 'download' }) {
  return <>
    {(['appstore', 'android', 'desktop'] as const).map(kind => (
      <StoreBadge key={kind} kind={kind} locale={locale} testId={`${placement}-${kind}-open`} />
    ))}
  </>
}

export function LandingHero({ locale }: { locale: Locale }) {
  const copy = heroText[locale]
  return (
    <PromotionHero className="ds-theme" data-appearance="dark" lang={locale}
      heading={<>{copy.title}<br />NiVoca</>}
      description={copy.lead}
      mark={<img src={iconUrl} alt="" width={312} height={312} fetchPriority="high" className={styles.icon} />}
      actions={<StoreLinks locale={locale} />}
      media={<DeviceFrame>
        <img src={screenshotUrl} width={680} height={1475} alt={copy.imageAlt} decoding="async" />
      </DeviceFrame>}
    />
  )
}
