import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import arrow from '@iconify-icons/material-symbols/arrow-outward-rounded'
import web from '@iconify-icons/material-symbols/web-asset-rounded'
import phone from '@iconify-icons/material-symbols/phone-iphone'
import settings from '@iconify-icons/material-symbols/settings-outline'
import book from '@iconify-icons/material-symbols/menu-book-outline'
import desktop from '@iconify-icons/material-symbols/desktop-mac-outline'
import article from '@iconify-icons/material-symbols/article-outline'
import note from '@iconify-icons/material-symbols/edit-note'
import { CommandPalette } from '../components/navigation'
import { Button } from '../components/ui/button'
import { useLocale } from '../locale'
import { version, devDependencies } from '../../package.json'
import styles from './overview.module.css'

const surfaces = [
  { title: 'Shared Notebook', id: 'examples-app-shared-notebook--default', icon: book,
    ko: '태그 편집, 공유 상태와 편집자', en: 'Tag editing, sharing status, and editors', ja: 'タグ編集、共有状態と編集者' },
  { title: 'Landing', id: 'examples-landing-promotion-page--default', icon: web,
    ko: '제품 소개와 다운로드', en: 'Product introduction and downloads', ja: '製品紹介とダウンロード' },
  { title: 'App', id: 'examples-app-daily-quiz--default', icon: phone,
    ko: '일일 퀴즈와 정답 확인', en: 'Daily quiz and answer review', ja: 'デイリークイズと答え合わせ' },
  { title: 'NiVoca Settings', id: 'examples-app-settings--default', icon: settings,
    ko: '앱 환경설정과 퀴즈 구성', en: 'App and quiz preferences', ja: 'アプリ設定とクイズの設定' },
  { title: 'NiVoca Word Detail', id: 'examples-app-word-detail--default', icon: book,
    ko: '단어 탐색과 예문 보기', en: 'Browse words and usage examples', ja: '単語の移動と例文の確認' },
  { title: 'Desktop', id: 'examples-desktop-game-ocr--default', icon: desktop,
    ko: '게임 OCR과 단어 저장', en: 'Game OCR and vocabulary capture', ja: 'ゲームOCRと単語の保存' },
  { title: 'Jun Devlog', id: 'examples-blog-jun-devlog--default', icon: article,
    ko: '터미널과 애니메이션 헤드라인', en: 'Terminal and animated headline', ja: 'ターミナルと見出しのアニメーション' },
  { title: 'Personal Memo', id: 'examples-app-personal-memo--default', icon: note,
    ko: '문서 목차와 저장 상태', en: 'Document outline and save status', ja: '文書の目次と保存状態' },
] as const
const copy = {
  ko: { find: '컴포넌트 찾기', intro: 'NiVoca, Jun Devlog, Personal Memo에서 쓰는 요소를 내 제품의 테마로 조립하세요.', use: '다른 앱에 적용하기', components: '컴포넌트 바로가기', examples: '제품별 적용 예제', stack: '개발 환경', type: '서체 견본' },
  en: { find: 'Find a component', intro: 'Build with patterns from NiVoca, Jun Devlog, and Personal Memo in your own product theme.', use: 'Use in another app', components: 'Explore components', examples: 'Product examples', stack: 'Toolchain', type: 'Type specimen' },
  ja: { find: 'コンポーネントを探す', intro: 'NiVoca、Jun Devlog、Personal Memo の部品を、自分の製品のテーマで組み立てられます。', use: '別のアプリで使う', components: 'コンポーネント', examples: '製品別の使用例', stack: '開発環境', type: '書体見本' },
}
const shortcuts = [
  { label: 'Route Map', id: 'ui-maps-route-map--walking-route' },
  { label: 'Contact Fields', id: 'ui-form-input-collection--contact-details' },
  { label: 'Time · Month · Week · DateTime', id: 'ui-form-input-collection--review-schedule' },
  { label: 'Choice · Color · File', id: 'ui-form-input-collection--wordbook-preferences' },
  { label: 'Native HTML Controls', id: 'ui-form-input-collection--native-controls' },
  { label: 'Input OTP', id: 'ui-patterns-workspace-controls--one-time-code' },
  { label: 'Alert Dialog', id: 'ui-patterns-workspace-controls--delete-confirmation' },
  { label: 'Slider', id: 'ui-patterns-workspace-controls--daily-goal-slider' },
  { label: 'Code Block', id: 'ui-patterns-workspace-controls--copyable-code' },
  { label: 'Carousel', id: 'ui-patterns-wordbook-showcase--flashcard-carousel' },
  { label: 'Bento Grid · Marquee · Shimmer Button', id: 'ui-patterns-wordbook-showcase--bento-and-marquee' },
  { label: 'Tag', id: 'ui-data-tag--default' },
  { label: 'Tag Input', id: 'ui-form-tag-input--default' },
  { label: 'Badge', id: 'ui-data-badge--states' },
  { label: 'Notification Inbox', id: 'ui-feedback-notification-inbox--default' },
  { label: 'Count Badge', id: 'ui-data-badge--notifications' },
  { label: 'Status Dot', id: 'ui-data-status-dot--sync-states' },
  { label: 'Avatar Group', id: 'ui-data-avatar-group--editors' },
  { label: 'Header', id: 'ui-layout-header--default' },
  { label: 'Footer', id: 'ui-layout-footer--default' },
  { label: 'Page Layout', id: 'ui-layout-page-layout--default' },
  { label: 'Date Picker', id: 'ui-form-date-picker--default' },
  { label: 'Date Range Picker', id: 'ui-form-date-range-picker--default' },
  { label: 'Data Table', id: 'ui-data-data-table--default' },
  { label: 'Description List', id: 'ui-data-description-list--default' },
  { label: 'Tooltip', id: 'ui-overlay-tooltip--default' },
  { label: 'Filter Chip', id: 'ui-form-filter-chip--default' },
  { label: 'Tabs', id: 'ui-navigation-tabs--default' },
  { label: 'Snackbar', id: 'ui-feedback-snackbar--undo' },
  { label: 'Word Transition', id: 'ui-motion-patterns--shared-element' },
  { label: 'Review Summary', id: 'ui-motion-patterns--review-summary' },
  { label: 'Answer Feedback', id: 'ui-motion-patterns--answer-feedback' },
  { label: 'Scroll Motion', id: 'ui-motion-scroll--default' },
  { label: 'Entrance Motion', id: 'ui-motion-entrance--default' },
  { label: 'Theme Builder', id: 'guidelines-theme-builder--default' },
  { label: 'Charts', id: 'ui-data-charts--default' },
  { label: 'Chart Atlas', id: 'ui-data-chart-atlas--bar-chart' },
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2>{text.components}</h2><CommandPalette label={text.find} shortcut
            commands={shortcuts.map(item => ({ ...item, kind: 'link', href: href(item.id), target: '_top' }))} />
        </div>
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
              <a key={surface.title} className={styles.link} target="_top" href={href(surface.id)} data-testid={'overview-example-open-' + surface.title.toLowerCase().replaceAll(' ', '-')}>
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
