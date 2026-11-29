import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import add from '@iconify-icons/material-symbols/add'
import book from '@iconify-icons/material-symbols/menu-book-outline'
import search from '@iconify-icons/material-symbols/search'
import check from '@iconify-icons/material-symbols/check'
import close from '@iconify-icons/material-symbols/close'
import { useLocale } from '../locale'

const tokens = ['background', 'card', 'secondary', 'border', 'foreground', 'muted-foreground', 'primary', 'accent-foreground', 'success', 'destructive']
const text = {
  ko: { colors: '의미별 색상', type: '서체와 글자 크기', space: '간격과 모서리', spacing: '간격', radius: '모서리', icons: '아이콘', sample: '단어를 모으고 기억하기' },
  en: { colors: 'Semantic colors', type: 'Typography', space: 'Spacing and radius', spacing: 'Spacing', radius: 'Corner radius', icons: 'Icons', sample: 'Collect and remember words' },
  ja: { colors: '役割別の色', type: '書体と文字サイズ', space: '余白と角丸', spacing: '余白', radius: '角丸', icons: 'アイコン', sample: 'ことばを集めて覚える' },
}
function FoundationContent({ section }: { section: 'colors' | 'type' | 'space' | 'icons' }) {
  const locale = useLocale()
  const copy = text[locale]
  return <article className="mx-auto max-w-4xl p-4 text-foreground sm:p-8">
    <h1 className="mb-8 text-3xl font-bold tracking-tight">{copy[section]}</h1>
    {section === 'colors' && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{tokens.map(token =>
      <div key={token} className="overflow-hidden rounded-lg border bg-card"><div className="h-18 border-b" style={{ backgroundColor: 'var(--' + token + ')' }} /><code className="block p-3 text-xs">{'--' + token}</code></div>
    )}</div>}
    {section === 'type' && <><p className="mb-6 font-mono text-sm text-muted-foreground">Pretendard JP Variable · 100–900</p>
      {([['Display', 48, 700], ['Headline', 28, 700], ['Title', 20, 600], ['Body', 15, 400], ['Label', 12, 500]] as const).map(([label, size, weight]) =>
        <div key={label} className="grid gap-2 border-t py-4"><code className="text-xs text-muted-foreground">{label} · {size}px / {weight}</code>
          <p style={{ fontSize: size, fontWeight: weight, lineHeight: 1.25 }}>{copy.sample}</p></div>)}
      <p className="mt-5 border-t pt-5"><span lang="ko">기억</span> · <span lang="en">Memory</span> · <span lang="ja">記憶</span></p></>}
    {section === 'space' && <><h2 className="mb-3 font-semibold">{copy.spacing}</h2>{[4,8,12,16,20,24,32].map(size => <div key={size} className="mb-2 flex items-center gap-3">
      <code className="w-12 text-xs">{size}px</code><div className="h-4 bg-primary" style={{ width: size }} /></div>)}
      <h2 className="mt-8 mb-3 font-semibold">{copy.radius}</h2><div className="flex flex-wrap gap-4">{(['badge','control','card','dialog'] as const).map(role =>
      <div key={role} className="grid size-20 place-items-center border border-input bg-secondary text-xs" style={{ borderRadius: 'var(--ds-radius-' + role + ')' }}>{role}</div>)}</div></>}
    {section === 'icons' && <div className="flex flex-wrap gap-3">{Object.entries({ add, search, book, check, close }).map(([label,icon]) =>
      <figure key={label} className="grid min-w-24 justify-items-center gap-4 rounded-md border p-4">
        <Icon icon={icon} className="size-6 text-accent-foreground" /><figcaption className="font-mono text-xs">{label}</figcaption></figure>)}</div>}
  </article>
}
const meta = { title: 'Foundation/Tokens', component: FoundationContent, parameters: { controls: { disable: true } } } satisfies Meta<typeof FoundationContent>
export default meta
type Story = StoryObj<typeof meta>
export const Colors: Story = { args: { section: 'colors' } }
export const Typography: Story = { args: { section: 'type' } }
export const Spacing: Story = { args: { section: 'space' } }
export const Icons: Story = { args: { section: 'icons' } }
