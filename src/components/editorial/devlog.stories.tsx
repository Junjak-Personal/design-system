import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale, type Locale } from '../../locale'
import { Button } from '../ui/button'
import { AnimatedHeadline, TerminalSequence, type TerminalLine } from './index'

const copy = {
  ko: { site: '개인 블로그', greeting: "Hello World! I'm Junja", intro: '웹 개발과 개인 프로젝트의 구현 과정을 기록합니다.', replay: '다시 재생', log: ['✔ 실행 환경 확인', '✔ 의존성 불러오기', '✔ 업데이트 확인', 'ℹ 최신 버전입니다.', '블로그를 열었습니다.'] },
  en: { site: 'Personal blog', greeting: "Hello World! I'm Junja", intro: 'Notes on web development and the projects I build.', replay: 'Replay', log: ['✔ Preflight checks.', '✔ Loading dependencies…', '✔ Checking updates…', 'ℹ Running the latest version.', 'Blog loaded successfully.'] },
  ja: { site: '個人ブログ', greeting: "Hello World! I'm Junja", intro: 'ウェブ開発と個人プロジェクトの制作過程を記録しています。', replay: 'もう一度再生', log: ['✔ 実行環境を確認', '✔ 依存関係を読み込み', '✔ 更新を確認', 'ℹ 最新バージョンです。', 'ブログを開きました。'] },
} as const satisfies Record<Locale, { site: string; greeting: string; intro: string; replay: string; log: readonly [string, string, string, string, string] }>

function Devlog({ direction }: { direction: 'up' | 'left' }) {
  const locale = useLocale()
  const text = copy[locale]
  const [run, setRun] = useState(0)
  const lines: TerminalLine[] = [
    { kind: 'command', text: '> bunx blog@latest init' },
    { kind: 'success', text: text.log[0] },
    { kind: 'success', text: text.log[1] },
    { kind: 'success', text: text.log[2] },
    { kind: 'info', text: text.log[3] },
    { kind: 'output', text: text.log[4] },
  ]
  return <main lang={locale} className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
    <header className="grid justify-items-center gap-3 pb-8 text-center">
      <p className="text-xs font-semibold tracking-[.23em] text-muted-foreground uppercase">{text.site}</p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Jun Devlog</h1>
    </header>
    <div className="mx-auto max-w-lg">
      <TerminalSequence key={locale + run} lines={lines} data-testid="devlog-sequence-preview" />
      <div className="mt-3 flex justify-end">
        <Button variant="outline" size="sm" data-testid="devlog-motion-replay" onClick={() => setRun(value => value + 1)}>{text.replay}</Button>
      </div>
    </div>
    <section className="mt-10 grid gap-3 text-center">
      <AnimatedHeadline key={locale + direction + run} direction={direction} delayMs={2400} text={text.greeting} />
      <p className="text-muted-foreground">{text.intro}</p>
    </section>
  </main>
}
const meta = {
  title: 'Examples/Blog/Jun Devlog', component: Devlog, args: { direction: 'up' },
  argTypes: { direction: { control: 'inline-radio', options: ['up', 'left'] } },
} satisfies Meta<typeof Devlog>
export default meta
export const Default: StoryObj<typeof meta> = {}
