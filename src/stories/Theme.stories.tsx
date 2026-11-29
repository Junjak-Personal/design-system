import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { DesignTheme } from '../components/design-theme'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { useLocale } from '../locale'
import { version } from '../../package.json'

import { fieldnoteBrand } from './fieldnote-brand'
const content = {
  ko: { heading: '다른 앱에 적용하기', intro: '패키지와 스타일을 불러오고, 앱의 루트를 DesignTheme으로 감싸세요. 브랜드 색과 표시 모드를 지정하면 내부 부품이 함께 바뀝니다.', fieldnote: 'Fieldnote 적용 예제 열기', install: '패키지 설치', scope: '테마 적용', demo: '같은 폼, 두 가지 테마', title: '노트 제목', placeholder: '산책 중 발견한 것', save: '저장', saved: '저장됨' },
  en: { heading: 'Use in another app', intro: 'Import the package and stylesheet. Wrap the app in DesignTheme to apply its brand and appearance to every component inside.', fieldnote: 'Open the Fieldnote example', install: 'Install the package', scope: 'Apply the theme', demo: 'One form, two themes', title: 'Note title', placeholder: 'Something from my walk', save: 'Save', saved: 'Saved' },
  ja: { heading: '別のアプリで使う', intro: 'パッケージとスタイルを読み込み、アプリを DesignTheme で囲みます。ブランド色と表示モードは内側の部品に反映されます。', fieldnote: 'Fieldnote の使用例を開く', install: 'パッケージの導入', scope: 'テーマの適用', demo: '同じフォーム、二つのテーマ', title: 'ノートのタイトル', placeholder: '散歩で見つけたもの', save: '保存', saved: '保存しました' },
}
const example = `import { Button, DesignTheme } from '@junjak-personal/design-system'
import '@junjak-personal/design-system/styles.css'

const brand = {
  primary: '#26624c', onPrimary: '#fff',
  accent: { light: '#206348', dark: '#91d4b6' },
}

<DesignTheme brand={brand} appearance="system" locale="ko">
  <Button onClick={save}>저장</Button>
</DesignTheme>`

function Sample({ appearance }: { appearance: 'light' | 'dark' }) {
  const locale = useLocale()
  const copy = content[locale]
  const [saved, setSaved] = useState(false)
  return <DesignTheme brand={fieldnoteBrand} appearance={appearance} locale={locale} className="rounded-xl border p-5">
    <p className="mb-5 text-lg font-semibold text-accent-foreground">Fieldnote</p>
    <form className="grid gap-3" onSubmit={e => { e.preventDefault(); setSaved(true) }}>
      <label className="grid gap-2 text-sm font-semibold">{copy.title}
        <Input data-testid={'theme-note-input-' + appearance} required placeholder={copy.placeholder} onChange={() => setSaved(false)} /></label>
      <div className="flex items-center justify-end gap-3"><output className="text-sm">{saved && copy.saved}</output>
        <Button type="submit" data-testid={'theme-note-save-' + appearance}>{copy.save}</Button></div>
    </form>
  </DesignTheme>
}
function ThemeGuide() {
  const locale = useLocale()
  const text = content[locale]
  const query = new URLSearchParams(window.location.search)
  const exampleParams = new URLSearchParams({ path: '/story/examples-fieldnote-brand-theme--default' })
  const globals = query.get('globals')
  if (globals) exampleParams.set('globals', globals)
  const codeStyle = 'my-3 overflow-x-auto rounded-lg border bg-secondary p-4 text-xs leading-relaxed sm:text-sm'
  return <article className="mx-auto grid max-w-4xl gap-7 p-4 sm:p-8">
    <header><h1 className="text-3xl font-bold tracking-tight">{text.heading}</h1><p className="mt-3 max-w-prose text-muted-foreground">{text.intro}</p><Button asChild variant="outline" size="sm" className="mt-4"><a target="_top" data-testid="guide-fieldnote-open" href={'./?' + exampleParams}>{text.fieldnote}</a></Button></header>
    <section><h2 className="text-lg font-semibold">{text.install}</h2><pre className={codeStyle}><code>pnpm add https://design-system.jun-devlog.win/packages/design-system-{version}.tgz</code></pre></section>
    <section><h2 className="text-lg font-semibold">{text.scope}</h2><pre className={codeStyle}><code>{example.replace('>저장<', '>' + text.save + '<')}</code></pre></section>
    <section><h2 className="mb-3 text-lg font-semibold">{text.demo}</h2><div className="grid gap-3 sm:grid-cols-2"><Sample appearance="light" /><Sample appearance="dark" /></div></section>
  </article>
}
const meta = { title: 'Guidelines/Theme and installation', component: ThemeGuide, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof ThemeGuide>
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본' }
