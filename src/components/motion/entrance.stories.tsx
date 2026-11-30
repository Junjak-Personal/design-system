import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import replay from '@iconify-icons/material-symbols/replay'
import { Button } from '../ui/button'
import { useLocale } from '../../locale'
import { MotionEntrance } from './motion'

const effects = ['fade', 'scale', 'rise'] as const
const copy = {
  ko: { title: '앱 요소 등장', replay: '다시 재생', group: '등장 효과', fade: '서서히 나타나기', scale: '커지며 나타나기', rise: '올라오며 나타나기', saved: '단어장에 저장됨', meaning: '책갈피' },
  en: { title: 'App entrance motion', replay: 'Replay', group: 'Entrance effect', fade: 'Fade in', scale: 'Scale in', rise: 'Rise in', saved: 'Saved to vocabulary', meaning: 'Bookmark' },
  ja: { title: 'アプリの表示モーション', replay: 'もう一度再生', group: '表示効果', fade: 'フェードイン', scale: '拡大して表示', rise: '下から表示', saved: '単語帳に保存しました', meaning: '本のページを示すもの' },
}

function EntranceExample() {
  const text = copy[useLocale()]
  const [effect, setEffect] = useState<NonNullable<ComponentProps<typeof MotionEntrance>['effect']>>('fade')
  const [run, setRun] = useState(0)
  return <main className="mx-auto grid max-w-3xl gap-5 px-2 py-4 sm:p-8">
    <h1 className="text-3xl font-bold tracking-tight">{text.title}</h1>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label={text.group}>
        {effects.map(option => <Button key={option} variant={effect === option ? 'default' : 'outline'}
          aria-pressed={effect === option} size="sm" data-testid={'motion-effect-select-' + option}
          onClick={() => { setEffect(option); setRun(value => value + 1) }}>{text[option]}</Button>)}
      </div>
      <Button size="sm" variant="outline" data-testid="motion-entrance-replay" onClick={() => setRun(value => value + 1)}>
        <Icon icon={replay} />{text.replay}
      </Button>
    </div>
    <div className="grid min-h-72 place-items-center rounded-xl border bg-secondary p-5">
      <MotionEntrance key={run} effect={effect} data-testid="motion-card-preview" className="grid w-full max-w-sm gap-2 rounded-lg border bg-card p-6 shadow-sm">
        <p className="text-sm font-medium text-accent-foreground">{text.saved}</p>
        <strong lang="ja" className="text-6xl leading-tight tracking-tight">栞</strong>
        <p><span lang="ja">しおり</span><span className="px-2 text-muted-foreground" aria-hidden="true">/</span>{text.meaning}</p>
      </MotionEntrance>
    </div>
    <code className="text-sm text-muted-foreground">{'--ds-motion-' + effect}</code>
  </main>
}
const meta = { title: 'UI/Motion/Entrance', component: EntranceExample, parameters: { controls: { disable: true } } } satisfies Meta<typeof EntranceExample>
export default meta
export const Default: StoryObj<typeof meta> = {}
