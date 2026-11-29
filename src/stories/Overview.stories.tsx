import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import arrow from '@iconify-icons/material-symbols/arrow-outward-rounded'
import web from '@iconify-icons/material-symbols/web-asset-rounded'
import phone from '@iconify-icons/material-symbols/phone-iphone'
import desktop from '@iconify-icons/material-symbols/desktop-mac-outline'
import { useLocale } from '../locale'
import { version, devDependencies } from '../../package.json'
import styles from './overview.module.css'

const surfaces = [
  { title: 'Landing', id: 'examples-landing-hero--default', icon: web,
    ko: '제품 소개와 다운로드', en: 'Product introduction and downloads', ja: '製品紹介とダウンロード' },
  { title: 'App', id: 'examples-app-daily-quiz--default', icon: phone,
    ko: '일일 퀴즈와 정답 확인', en: 'Daily quiz and answer review', ja: 'デイリークイズと答え合わせ' },
  { title: 'Desktop', id: 'examples-desktop-game-ocr--default', icon: desktop,
    ko: '게임 OCR과 단어 저장', en: 'Game OCR and vocabulary capture', ja: 'ゲームOCRと単語の保存' },
] as const
const copy = {
  ko: { intro: 'NiVoca의 랜딩, 앱, 데스크톱을 구성하는 인터페이스와 디자인 토큰.', examples: '제품별 예제', stack: '개발 환경', type: '서체 견본' },
  en: { intro: 'Interfaces and design tokens from the NiVoca landing page, app, and desktop.', examples: 'Product examples', stack: 'Toolchain', type: 'Type specimen' },
  ja: { intro: 'NiVoca のランディングページ、アプリ、デスクトップを構成する UI とデザイントークン。', examples: '製品別の使用例', stack: '開発環境', type: '書体見本' },
}
const versions = [['React', devDependencies.react], ['TypeScript', devDependencies.typescript], ['Vite+', devDependencies['vite-plus']], ['Storybook', devDependencies.storybook]]

function Overview() {
  const locale = useLocale()
  const text = copy[locale]
  const globals = new URLSearchParams(window.location.search).get('globals')
  return (
    <main className={styles.page}>
      <div className={styles.cover}>
        <div className={styles.lead}>
          <div className={styles.release}><span aria-hidden="true" />v{version}</div>
          <h1>Junjak<br />Design System</h1>
          <p>{text.intro}</p>
        </div>
        <figure className={styles.specimen} aria-label={text.type}>
          <figcaption><span>Pretendard JP</span><span>700</span></figcaption>
          <strong lang="ja">学</strong>
          <div className={styles.specimenFoot}><span lang="ja">まなぶ</span><span>U+5B66</span></div>
        </figure>
      </div>
      <section className={styles.section}>
        <h2>{text.examples}</h2>
        <div className={styles.grid}>
          {surfaces.map(surface => {
            const params = new URLSearchParams({ path: '/story/' + surface.id })
            if (globals) params.set('globals', globals)
            return (
              <a key={surface.title} className={styles.link} target="_top" href={'./?' + params} data-testid={'overview-example-open-' + surface.title.toLowerCase()}>
                <span className={styles.icon}><Icon icon={surface.icon} /></span>
                <span><strong>{surface.title}</strong><small>{surface[locale]}</small></span>
                <Icon className={styles.arrow} icon={arrow} />
              </a>
            )
          })}
        </div>
      </section>
      <section className={styles.section}>
        <h2>{text.stack}</h2>
        <dl className={styles.stack}>{versions.map(([tool, value]) => <div key={tool}><dt>{tool}</dt><dd>{value}</dd></div>)}</dl>
      </section>
    </main>
  )
}

const meta = { title: '시작하기/지금 버전', id: 'start-overview', component: Overview, parameters: { layout: 'fullscreen', controls: { disable: true } } } satisfies Meta<typeof Overview>
export default meta
export const Default: StoryObj<typeof meta> = { name: '개요' }
