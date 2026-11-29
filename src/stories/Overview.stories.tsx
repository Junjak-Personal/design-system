import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import arrow from '@iconify-icons/material-symbols/arrow-outward-rounded'
import web from '@iconify-icons/material-symbols/web-asset-rounded'
import phone from '@iconify-icons/material-symbols/phone-iphone'
import desktop from '@iconify-icons/material-symbols/desktop-mac-outline'
import { Button } from '../components/ui/button'
import { useLocale } from '../locale'
import { version, devDependencies } from '../../package.json'
import styles from './overview.module.css'

const surfaces = [
  { title: 'Landing', id: 'examples-landing-promotion-page--default', icon: web,
    ko: '제품 소개와 다운로드', en: 'Product introduction and downloads', ja: '製品紹介とダウンロード' },
  { title: 'App', id: 'examples-app-daily-quiz--default', icon: phone,
    ko: '일일 퀴즈와 정답 확인', en: 'Daily quiz and answer review', ja: 'デイリークイズと答え合わせ' },
  { title: 'Desktop', id: 'examples-desktop-game-ocr--default', icon: desktop,
    ko: '게임 OCR과 단어 저장', en: 'Game OCR and vocabulary capture', ja: 'ゲームOCRと単語の保存' },
] as const
const copy = {
  ko: { intro: 'NiVoca에서 다듬은 폼, 앱 탐색, 프로모션 섹션을 내 제품의 테마로 조립하세요.', use: '다른 앱에 적용하기', components: '컴포넌트 바로가기', examples: 'NiVoca 적용 예제', stack: '개발 환경', type: '서체 견본' },
  en: { intro: 'Build forms, app navigation, and promotion pages with patterns from NiVoca and your own product theme.', use: 'Use in another app', components: 'Explore components', examples: 'NiVoca examples', stack: 'Toolchain', type: 'Type specimen' },
  ja: { intro: 'NiVoca で培ったフォーム、ナビゲーション、プロモーションの部品を、自分の製品のテーマで組み立てられます。', use: '別のアプリで使う', components: 'コンポーネント', examples: 'NiVoca の使用例', stack: '開発環境', type: '書体見本' },
}
const shortcuts = [
  { label: 'Header', id: 'ui-layout-header--default' },
  { label: 'Footer', id: 'ui-layout-footer--default' },
  { label: 'Page Layout', id: 'ui-layout-page-layout--default' },
  { label: 'Date Picker', id: 'ui-form-date-picker--default' },
  { label: 'Date Range Picker', id: 'ui-form-date-range-picker--default' },
  { label: 'Data Table', id: 'ui-data-data-table--default' },
  { label: 'Description List', id: 'ui-data-description-list--default' },
]
const versions = [['React', devDependencies.react], ['TypeScript', devDependencies.typescript], ['Vite+', devDependencies['vite-plus']], ['Storybook', devDependencies.storybook]]

function Overview() {
  const locale = useLocale()
  const text = copy[locale]
  const globals = new URLSearchParams(window.location.search).get('globals')
  function href(id: string) {
    const params = new URLSearchParams({ path: '/story/' + id })
    if (globals) params.set('globals', globals)
    return './?' + params
  }
  return (
    <main className={styles.page}>
      <div className={styles.cover}>
        <div className={styles.lead}>
          <div className={styles.release}><span aria-hidden="true" />v{version}</div>
          <h1>Junjak<br />Design System</h1>
          <p>{text.intro}</p>
          <Button asChild className="w-fit" size="sm"><a target="_top" data-testid="overview-guide-open" href={href('guidelines-theme-and-installation--default')}>{text.use}<Icon icon={arrow}/></a></Button>
        </div>
        <figure className={styles.specimen} aria-label={text.type}>
          <figcaption><span>Pretendard JP</span><span>700</span></figcaption>
          <strong lang="ja">学</strong>
          <div className={styles.specimenFoot}><span lang="ja">まなぶ</span><span>U+5B66</span></div>
        </figure>
      </div>
      <section className={styles.section}>
        <h2>{text.components}</h2>
        <nav aria-label={text.components} className="flex flex-wrap gap-2">
          {shortcuts.map(({ id, label }) => <Button key={id} variant="outline" size="sm" asChild>
            <a target="_top" data-testid={'overview-component-open-' + id} href={href(id)}>{label}</a>
          </Button>)}
        </nav>
      </section>
      <section className={styles.section}>
        <h2>{text.examples}</h2>
        <div className={styles.grid}>
          {surfaces.map(surface => {
            return (
              <a key={surface.title} className={styles.link} target="_top" href={href(surface.id)} data-testid={'overview-example-open-' + surface.title.toLowerCase()}>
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
