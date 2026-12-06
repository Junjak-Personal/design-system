import { useId, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import play from '@iconify-icons/material-symbols/play-arrow'
import { useLocale } from '../locale'
import { BentoCard, BentoGrid } from '../components/promotion'
import { Marquee } from '../components/motion'
import { Carousel } from '../components/navigation'
import { ShimmerButton } from '../components/ui/shimmer-button'
import { demoCopy, sampleWords } from '../patterns/app/word-detail/fixture'

const content = {
  ko: { review: '카드로 복습', close: '카드 닫기', vocabulary: '수록 단어', level: '일본어 능력시험', preview: '단어 미리보기' },
  en: { review: 'Review flashcards', close: 'Close flashcards', vocabulary: 'Words in this book', level: 'Japanese proficiency', preview: 'Word preview' },
  ja: { review: 'カードで復習', close: 'カードを閉じる', vocabulary: '収録単語', level: '日本語能力試験', preview: '単語のプレビュー' },
}

function Flashcards() {
  const locale = useLocale()
  const words = sampleWords(locale)
  return <Carousel label={content[locale].review} slides={words.map(word => ({ id: word.id, content:
    <article className="grid min-h-48 content-center justify-items-center gap-1 rounded-lg border bg-secondary p-4">
      <p lang="ja" className="text-sm text-muted-foreground">{word.reading}</p>
      <h3 lang="ja" className="text-5xl font-bold">{word.term}</h3><p>{word.meaning}</p>
    </article> }))} />
}

function Showcase() {
  const locale = useLocale()
  const text = content[locale]
  const words = sampleWords(locale)
  const [open, setOpen] = useState(false)
  const cardsId = useId()
  return <main className="mx-auto grid max-w-3xl gap-4">
    <BentoGrid>
      <BentoCard wide className="justify-between bg-secondary">
        <h1 className="text-3xl font-bold">{demoCopy[locale].journal}</h1>
        <p lang="ja" className="my-3 text-5xl font-bold tracking-wide text-accent-foreground">{words.map(w => w.term).join(' · ')}</p>
        <ShimmerButton className="self-start" aria-expanded={open} aria-controls={cardsId} onClick={() => setOpen(current => !current)}>
          <Icon icon={play} aria-hidden="true" />{open ? text.close : text.review}
        </ShimmerButton>
      </BentoCard>
      <BentoCard className="justify-between"><h2 className="text-sm text-muted-foreground">{text.level}</h2>
        <strong className="text-3xl">{words[0]?.level}</strong></BentoCard>
      <BentoCard><h2 className="text-sm text-muted-foreground">{text.vocabulary}</h2><strong className="text-3xl tabular-nums">{words.length}</strong></BentoCard>
      <BentoCard wide><h2 className="font-semibold">{text.preview}</h2><Marquee label={text.preview} items={words.map(w => w.term + ' · ' + w.reading + ' · ' + w.meaning)} /></BentoCard>
    </BentoGrid>
    <div id={cardsId} hidden={!open}>{open && <Flashcards />}</div>
  </main>
}

const meta = { title: 'UI/Patterns/Wordbook Showcase', parameters: { controls: { disable: true } } } satisfies Meta
export default meta
export const BentoAndMarquee: StoryObj = { render: () => <Showcase /> }
export const FlashcardCarousel: StoryObj = { render: () => <div className="mx-auto max-w-md"><Flashcards /></div> }
