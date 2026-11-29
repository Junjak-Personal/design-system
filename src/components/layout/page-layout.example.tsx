import { useSyncExternalStore } from 'react'
import { Icon } from '@iconify/react'
import book from '@iconify-icons/material-symbols/menu-book-outline'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Footer, Header, PageLayout } from './page-layout'

const copy = {
  ko: { main: '주 메뉴', menu: '메뉴', footer: '하단 메뉴', notes: '산책 노트', places: '장소', guide: '사용 가이드', product: '제품', resources: '자료', source: '소스 코드', brand: '산책하며 발견한 장소를 담는 노트.', notesBody: '서울숲에서 한강까지 걸으며 기록한 두 장소입니다.', placesBody: '서울숲 · 뚝섬한강공원', guideBody: '산책 노트에서 기록을 읽고, 장소 메뉴에서 방문한 곳을 확인하세요.' },
  en: { main: 'Primary navigation', menu: 'Menu', footer: 'Footer navigation', notes: 'Walking notes', places: 'Places', guide: 'Quick guide', product: 'Product', resources: 'Resources', source: 'Source code', brand: 'A notebook for the places you find on foot.', notesBody: 'Two places from a walk between Seoul Forest and the Han River.', placesBody: 'Seoul Forest · Ttukseom Hangang Park', guideBody: 'Open Walking notes to read the log, or choose Places to see where you went.' },
  ja: { main: 'メインナビゲーション', menu: 'メニュー', footer: 'フッターナビゲーション', notes: '散歩ノート', places: '場所', guide: '使い方', product: '製品', resources: '資料', source: 'ソースコード', brand: '散歩で出会った場所を記録するノート。', notesBody: 'ソウルの森から漢江まで歩いて見つけた二つの場所です。', placesBody: 'ソウルの森 · トゥクソム漢江公園', guideBody: '散歩ノートから記録を読み、場所のメニューから訪れた場所を確認できます。' },
}
const routes = { notes: '#walking-notes', places: '#places', guide: '#guide' }
function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
function getRoute() { return window.location.hash }
function defaultRoute() { return '' }

type ExampleProps = { show: 'header' | 'footer' | 'page'; compactFooter?: boolean; sticky?: boolean }
export function LayoutExample({ show, compactFooter = false, sticky = true }: ExampleProps) {
  const text = copy[useLocale()]
  const current = useSyncExternalStore(subscribe, getRoute, defaultRoute)
  const brand = <span className="inline-flex items-center gap-2"><Icon icon={book} className="size-5 text-accent-foreground" />Fieldnote</span>
  const navigation = [{ label: text.notes, href: routes.notes }, { label: text.places, href: routes.places }]
  const guide = { label: text.guide, href: routes.guide }
  const repository = { label: text.source, href: 'https://github.com/Junjak-Personal/design-system', target: '_blank' }
  const header = <Header brand={brand} brandHref={routes.notes} links={navigation} activeHref={current || routes.notes}
    navLabel={text.main} menuLabel={text.menu} sticky={sticky}
    action={<Button asChild size="sm"><a href={routes.guide} data-testid="header-guide-open">{text.guide}</a></Button>} />
  const legal = '© Fieldnote'
  const footer = compactFooter
    ? <Footer variant="compact" brand="Fieldnote" navLabel={text.footer} utilityLinks={[guide, repository]} legal={legal} />
    : <Footer brand={brand} description={text.brand} navLabel={text.footer}
        groups={[{ heading: text.product, links: navigation }, { heading: text.resources, links: [guide, repository] }]}
        legal={legal} />
  const pages = {
    [routes.notes]: { heading: text.notes, body: text.notesBody },
    [routes.places]: { heading: text.places, body: text.placesBody },
    [routes.guide]: { heading: text.guide, body: text.guideBody },
  }
  const page = pages[current] ?? pages[routes.notes]
  const article = <article className="mx-auto w-full max-w-6xl px-6 py-14 md:py-20" aria-live="polite">
    <h1 className="text-4xl font-semibold tracking-tight" data-testid="page-content-title">{page.heading}</h1>
    <p className="mt-4 max-w-prose leading-relaxed text-muted-foreground">{page.body}</p>
  </article>
  if (show === 'header') return <>{header}{current && article}</>
  if (show === 'footer') return <>{current && article}{footer}</>
  return <PageLayout header={header} footer={footer}>{article}</PageLayout>
}
