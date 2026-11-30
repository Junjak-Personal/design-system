import { useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import replay from '@iconify-icons/material-symbols/replay'
import { Button } from '../ui/button'
import { useLocale } from '../../locale'
import { ScrollProgress, ScrollReveal } from './motion'
import styles from './motion-examples.module.css'

const words = [
  { term: '余白', reading: 'よはく', ko: '여백', en: 'Margin', ja: '空いた部分' },
  { term: '木漏れ日', reading: 'こもれび', ko: '나뭇잎 사이로 비치는 햇살', en: 'Sunlight through leaves', ja: '葉の間から差す日光' },
  { term: '栞', reading: 'しおり', ko: '책갈피', en: 'Bookmark', ja: '本のページを示すもの' },
] as const
const copy = {
  ko: { title: '스크롤 모션', guide: '단어장 안을 스크롤하면 다음 단어가 나타납니다. 상단 막대는 읽은 위치를 보여 줍니다.', book: '일본어 단어장', progress: '단어장 읽기 진행률', replay: '처음부터 보기' },
  en: { title: 'Scroll motion', guide: 'Scroll inside the vocabulary book to reveal each word. The bar tracks your reading position.', book: 'Japanese vocabulary', progress: 'Vocabulary reading progress', replay: 'Start again' },
  ja: { title: 'スクロールモーション', guide: '単語帳の中をスクロールすると次の単語が現れます。上のバーで読んだ位置を確認できます。', book: '日本語の単語帳', progress: '単語帳の読書進捗', replay: '最初から見る' },
}

function ScrollExample() {
  const locale = useLocale()
  const text = copy[locale]
  const target = useRef<HTMLDivElement>(null)
  const [run, setRun] = useState(0)
  function restart() {
    target.current?.scrollTo({ top: 0, behavior: 'instant' })
    setRun(value => value + 1)
  }
  return <main className="mx-auto grid max-w-3xl gap-5 px-2 py-4 sm:p-8">
    <header className="grid gap-2">
      <h1 className="text-3xl font-bold tracking-tight">{text.title}</h1>
      <p className="text-muted-foreground">{text.guide}</p>
    </header>
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
        <h2 className="font-semibold">{text.book}</h2>
        <Button variant="outline" size="sm" onClick={restart} data-testid="motion-scroll-replay"><Icon icon={replay} />{text.replay}</Button>
      </div>
      <ScrollProgress targetRef={target} label={text.progress} />
      <div ref={target} tabIndex={0} role="region" aria-label={text.book} className={styles.reader} data-testid="motion-reader-scroll">
        {words.map((word, index) => <section key={word.term} className={styles.sheet} aria-label={word.term}>
          <ScrollReveal key={run} data-testid={'motion-word-reveal-' + index}>
            <p lang="ja" className="text-sm tracking-widest text-muted-foreground">{word.reading}</p>
            <h3 lang="ja" className={styles.term}>{word.term}</h3>
          </ScrollReveal>
          <ScrollReveal key={'meaning-' + run} effect="fade" delayStep={1}>
            <p className="mt-5 text-lg font-medium">{word[locale]}</p>
          </ScrollReveal>
          <small className={styles.folio} aria-hidden="true">{String(index + 1).padStart(2, '0')} / 03</small>
        </section>)}
      </div>
    </div>
  </main>
}
const meta = { title: 'UI/Motion/Scroll', component: ScrollExample, parameters: { controls: { disable: true } } } satisfies Meta<typeof ScrollExample>
export default meta
export const Default: StoryObj<typeof meta> = {}
