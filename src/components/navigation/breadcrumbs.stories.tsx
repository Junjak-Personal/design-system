import { useSyncExternalStore } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Breadcrumbs } from './breadcrumbs'

const copy = {
  ko: { label: '현재 위치', root: '단어장', folder: '자연', word: '木漏れ日', body: '木漏れ日 · 나뭇잎 사이로 비치는 햇빛' },
  en: { label: 'Breadcrumb', root: 'Word lists', folder: 'Nature', word: 'Komorebi', body: '木漏れ日 · Sunlight filtering through leaves' },
  ja: { label: 'パンくずリスト', root: '単語帳', folder: '自然', word: '木漏れ日', body: 'こもれび · 葉の間から差し込む日光' },
}

function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
function route() { return window.location.hash }
function defaultRoute() { return '#jds-word' }

function WordPath() {
  const text = copy[useLocale()]
  const hash = useSyncExternalStore(subscribe, route, defaultRoute)
  const pages = [
    { href: '#jds-library', label: text.root },
    { href: '#jds-nature', label: text.folder },
    { href: '#jds-word', label: text.word },
  ]
  const index = pages.findIndex(page => page.href === hash)
  const depth = index < 0 ? pages.length - 1 : index
  const child = pages[depth + 1]
  return <article className="mx-auto max-w-xl">
    <Breadcrumbs label={text.label} ancestors={pages.slice(0, depth)} current={pages[depth].label} />
    <h2 className="mt-5 mb-2 text-xl font-semibold">{pages[depth].label}</h2>
    {child ? <a className="text-foreground underline underline-offset-4" href={child.href}
      data-testid="breadcrumbs-child-open">{child.label}</a> : <p className="text-muted-foreground">{text.body}</p>}
  </article>
}

const meta = { title: 'UI/Navigation/Breadcrumbs', component: WordPath } satisfies Meta<typeof WordPath>
export default meta
export const Default: StoryObj<typeof meta> = {}
