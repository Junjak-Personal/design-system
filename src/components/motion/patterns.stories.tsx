import { useId, useRef, useState, type FormEvent } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import arrowBack from '@iconify-icons/material-symbols/arrow-back'
import arrowForward from '@iconify-icons/material-symbols/arrow-forward'
import replay from '@iconify-icons/material-symbols/replay'
import { useLocale } from '../../locale'
import { demoCopy, sampleWords } from '../../patterns/app/word-detail/fixture'
import { Accordion } from '../disclosure'
import { AnimatedHeadline } from '../editorial'
import { TextField } from '../forms'
import { Button } from '../ui/button'
import { CountUp, MotionHighlight, transitionView } from './index'

const labels = {
  ko: { back: '목록으로', replay: '다시 재생', complete: '오늘의 복습을 마쳤어요', total: '복습한 단어', correct: '맞힌 단어', unit: '개', prompt: '「花」를 히라가나로 읽으면?', reading: '읽는 법', check: '정답 확인', error: '읽는 법을 다시 확인하세요. 힌트를 펼쳐 볼 수 있어요.', success: '정답이에요. 花는 はな로 읽어요.', hint: '힌트', hintBody: '두 글자이며 は로 시작해요.' },
  en: { back: 'Back to words', replay: 'Replay', complete: 'Daily review complete', total: 'Words reviewed', correct: 'Correct answers', unit: '', prompt: 'How do you read 花 in hiragana?', reading: 'Reading', check: 'Check answer', error: 'Check the reading and try again. You can open the hint.', success: 'Correct. 花 is read はな.', hint: 'Hint', hintBody: 'Two characters, starting with は.' },
  ja: { back: '一覧に戻る', replay: 'もう一度再生', complete: '今日の復習が終わりました', total: '復習した単語', correct: '正解した単語', unit: '語', prompt: '「花」の読み方をひらがなで入力してください。', reading: '読み方', check: '答え合わせ', error: '読み方をもう一度確認してください。ヒントも使えます。', success: '正解です。「花」は「はな」と読みます。', hint: 'ヒント', hintBody: '「は」で始まる2文字です。' },
}

function WordNavigation() {
  const locale = useLocale()
  const words = sampleWords(locale)
  const [selected, setSelected] = useState<string | null>(null)
  const word = words.find(item => item.id === selected)
  const heading = useRef<HTMLHeadingElement>(null)
  const origin = useRef(new Map<string, HTMLButtonElement>())
  const prefix = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const termStyle = (id: string) => ({ viewTransitionName: 'word-' + prefix + '-' + id })

  return <main className="mx-auto max-w-xl rounded-xl border bg-card p-5 sm:p-8">
    {word ? <>
      <Button variant="outline" size="sm" data-testid="motion-word-back" onClick={() =>
        transitionView(() => setSelected(null), () => origin.current.get(word.id)?.focus())}>
        <Icon icon={arrowBack} />{labels[locale].back}
      </Button>
      <div className="my-8">
        <p lang="ja" className="text-sm text-muted-foreground">{word.reading}</p>
        <h1 ref={heading} tabIndex={-1} lang="ja" style={termStyle(word.id)} className="w-fit text-7xl leading-tight font-bold">{word.term}</h1>
        <p className="mt-2 text-xl">{word.meaning}</p>
      </div>
      {word.examples.map(example => <div key={example.sentence} className="border-t pt-4">
        <p lang="ja">{example.sentence}</p><p className="text-sm text-muted-foreground">{example.meaning}</p>
      </div>)}
    </> : <>
      <h1 className="mb-5 text-2xl font-bold">{demoCopy[locale].all}</h1>
      <ul className="grid gap-2">{words.map((item, i) => <li key={item.id}>
        <Button variant="outline" className="h-auto min-h-16 w-full justify-start gap-4 px-4 py-2 text-start"
          ref={node => { if (node) origin.current.set(item.id, node); else origin.current.delete(item.id) }}
          data-testid={'motion-word-open-' + i}
          onClick={() => transitionView(() => setSelected(item.id), () => heading.current?.focus())}>
          <span lang="ja" style={termStyle(item.id)} className="w-fit text-3xl">{item.term}</span>
          <span className="grid"><span>{item.meaning}</span><small lang="ja" className="text-muted-foreground">{item.reading}</small></span>
          <Icon icon={arrowForward} className="ms-auto" />
        </Button>
      </li>)}</ul>
    </>}
  </main>
}

function ReviewResults() {
  const text = labels[useLocale()]
  const [run, setRun] = useState(0)
  return <main className="mx-auto max-w-xl rounded-xl border bg-card p-5 sm:p-8">
    <div key={run}>
      <AnimatedHeadline as="h1" text={text.complete} />
      <dl className="my-6 grid grid-cols-2 gap-4 border-y py-5">
        {[{ label: text.total, value: 128 }, { label: text.correct, value: 116 }].map(({ label, value }) =>
          <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-2 text-3xl font-bold">
            <MotionHighlight><CountUp value={value} />{text.unit}</MotionHighlight>
          </dd></div>)}
      </dl>
    </div>
    <div className="flex justify-end"><Button variant="outline" onClick={() => setRun(i => i + 1)} data-testid="motion-results-replay">
      <Icon icon={replay}/>{text.replay}
    </Button></div>
  </main>
}

function QuizFeedback() {
  const text = labels[useLocale()]
  const [answer, setAnswer] = useState('')
  const [state, setState] = useState<'editing' | 'invalid' | 'correct'>('editing')
  const input = useRef<HTMLInputElement>(null)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const correct = answer.normalize('NFKC').trim() === 'はな'
    setState(correct ? 'correct' : 'invalid')
    if (!correct) input.current?.focus()
  }
  return <main className="mx-auto grid max-w-xl gap-5 rounded-xl border bg-card p-5 sm:p-8">
    <h1 className="text-2xl font-bold">{text.prompt}</h1>
    <form className="grid gap-3" onSubmit={submit}>
      <TextField name="reading" label={text.reading} ref={input} value={answer} autoComplete="off"
        error={state === 'invalid' ? text.error : undefined} onChange={e => { setAnswer(e.target.value); setState('editing') }} />
      <p role="status" className="text-sm font-medium empty:hidden">{state === 'correct' && text.success}</p>
      <Button type="submit" className="justify-self-end" data-testid="motion-answer-check">{text.check}</Button>
    </form>
    <Accordion label={text.hint} items={[{ id: 'hint', title: text.hint, content: text.hintBody }]} />
  </main>
}

const meta = { title: 'UI/Motion/Patterns', parameters: { controls: { disable: true } } } satisfies Meta
export default meta
export const SharedElement: StoryObj = { render: () => <WordNavigation /> }
export const ReviewSummary: StoryObj = { render: () => <ReviewResults /> }
export const AnswerFeedback: StoryObj = { render: () => <QuizFeedback /> }
