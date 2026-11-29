import { Icon } from '@iconify/react'
import android from '@iconify-icons/material-symbols/android'
import desktopMac from '@iconify-icons/material-symbols/desktop-mac-outline'
import phoneIphone from '@iconify-icons/material-symbols/phone-iphone'
import type { ReactNode } from 'react'
import { Button } from '../../components/ui/button'
import type { Locale } from '../../locale'
import iconUrl from './assets/nivoca-icon.webp'
import screenshotUrl from './assets/saved-words.webp'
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

export function StoreBadge({ kind, locale, href }: {
  kind: keyof typeof appStores
  locale: Locale
  href?: string
}) {
  const store = appStores[kind]
  return (
    <Button asChild variant="outline" className={styles.storeBadge}>
      <a href={href ?? store.href} target="_blank" rel="noopener noreferrer" lang={locale}
        data-kind={kind} data-testid={`landing-${kind}-open`}>
        <Icon icon={store.icon} width={26} height={26} aria-hidden="true" />
        <span className="flex flex-col items-start">
          <span className={styles.storeCaption}>{store.caption[locale]}</span>
          <span className={styles.storeName}>{store.name}</span>
        </span>
      </a>
    </Button>
  )
}

export function DeviceFrame({ children }: { children: ReactNode }) {
  return (
    <div className={styles.frame}>
      <div className={styles.screen}>{children}</div>
    </div>
  )
}

export function LandingHero({ locale }: { locale: Locale }) {
  const copy = heroText[locale]
  return (
    <section lang={locale} className={styles.hero}>
      <img src={iconUrl} alt="" width={312} height={312} fetchPriority="high" className={styles.icon} />
      <h1 className={styles.title}>{copy.title}<br />NiVoca</h1>
      <p className={styles.lead}>{copy.lead}</p>
      <div className={styles.storeList}>
        <StoreBadge kind="appstore" locale={locale} />
        <StoreBadge kind="android" locale={locale} />
        <StoreBadge kind="desktop" locale={locale} />
      </div>
      <div className={styles.heroFrame}>
        <DeviceFrame>
          <img src={screenshotUrl} width={680} height={1475} alt={copy.imageAlt} decoding="async" />
        </DeviceFrame>
      </div>
    </section>
  )
}
