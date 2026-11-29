import { Icon } from '@iconify/react'
import android from '@iconify-icons/material-symbols/android'
import desktopMac from '@iconify-icons/material-symbols/desktop-mac-outline'
import phoneIphone from '@iconify-icons/material-symbols/phone-iphone'
import { DeviceFrame, PromotionDownloadLink, PromotionHero } from '../../components/promotion'
import type { Locale } from '../../locale'
import iconUrl from './assets/nivoca-icon.webp?no-inline'
import screenshotUrl from './assets/saved-words.webp?no-inline'
import styles from './landing.module.css'

const appStores = {
  appstore: {
    icon: phoneIphone,
    name: 'App Store',
    caption: { ko: '다운로드', en: 'Download on the', ja: 'ダウンロード' },
    href: 'https://apps.apple.com/kr/app/nivoca/id6769042671',
  },
  android: {
    icon: android,
    name: 'Android Beta',
    caption: { ko: '베타 테스터 모집', en: 'Join the beta', ja: 'ベータテスター募集' },
    href: 'https://nivoca-landing.jun-devlog.win/beta',
  },
  desktop: {
    icon: desktopMac,
    name: 'macOS · Windows',
    caption: { ko: '데스크톱 다운로드', en: 'Download for desktop', ja: 'デスクトップ版を入手' },
    href: 'https://nivoca-landing.jun-devlog.win/desktop',
  },
}

const heroText = {
  ko: {
    title: '일본어 단어장',
    lead: '공부하다 만난 단어를 모아 보세요. 뜻과 예문을 찾아보고, 저장한 단어는 퀴즈로 복습할 수 있어요.',
    imageAlt: '저장한 단어 목록 화면',
  },
  en: {
    title: 'Japanese vocabulary',
    lead: 'Capture from the dictionary, a photo, or pasted text. Understand it through examples and kanji. Review it with quizzes. Built by a developer who passed JLPT N1 and studied in Japan.',
    imageAlt: 'Saved words screen',
  },
  ja: {
    title: '日本語の単語帳',
    lead: '勉強中に出会った単語を集めましょう。意味や例文を調べて、保存した単語をクイズで復習できます。',
    imageAlt: '保存した単語の一覧画面',
  },
} satisfies Record<Locale, { title: string; lead: string; imageAlt: string }>

export function StoreBadge({ kind, locale, href, testId }: {
  kind: keyof typeof appStores
  locale: Locale
  href?: string
  testId?: string
}) {
  const store = appStores[kind]
  return (
    <PromotionDownloadLink icon={<Icon icon={store.icon} width={26} height={26} />}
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
