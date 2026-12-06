import { useId, useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import capture from '@iconify-icons/material-symbols/center-focus-strong'
import overlay from '@iconify-icons/material-symbols/picture-in-picture-alt'
import { Button } from '../../components/ui/button'
import { useLocale, type Locale } from '../../locale'
import { desktopCopy } from './copy'
import { OcrResultOverlay, OcrTextEditor, OcrWordList, type OcrResults, type OcrWordRow } from './ocr'

const firstSample = '猫がいる。\n日本語を勉強する。'
const secondSample = '電車で駅に行く。'

const dictionary = [
  { term: '猫', reading: 'ねこ', meaning: { ko: '고양이', en: 'cat', ja: 'ネコ科の動物' } },
  { term: '日本語', reading: 'にほんご', meaning: { ko: '일본어', en: 'Japanese language', ja: '日本で使われる言語' } },
  { term: '勉強する', reading: 'べんきょうする', meaning: { ko: '공부하다', en: 'to study', ja: '知識を学ぶ' } },
  { term: '電車', reading: 'でんしゃ', meaning: { ko: '전철', en: 'train', ja: '電気で走る列車' } },
  { term: '駅', reading: 'えき', meaning: { ko: '역', en: 'station', ja: '列車に乗り降りする所' } },
  { term: '行く', reading: 'いく', meaning: { ko: '가다', en: 'to go', ja: '目的地へ向かう' } },
] satisfies { term: string; reading: string; meaning: Record<Locale, string> }[]

type Destination = 'word' | 'book'
type InitialState = OcrResults['status'] | 'empty' | 'overlay'

function OcrExample({ initial = 'ready' }: { initial?: InitialState }) {
  const locale = useLocale()
  const copy = desktopCopy[locale]
  const initialText = initial === 'empty' ? '' : firstSample
  const [draft, setDraft] = useState(initialText)
  const [appliedText, setAppliedText] = useState(initialText)
  const [phase, setPhase] = useState<OcrResults['status']>(
    initial === 'loading' || initial === 'error' ? initial : 'ready',
  )
  const [overlayOnly, setOverlayOnly] = useState(initial === 'overlay')
  const [saved, setSaved] = useState<Record<string, Destination>>({})
  const [selected, setSelected] = useState('')
  const [destination, setDestination] = useState<Destination>('word')
  const picker = useRef<HTMLDialogElement>(null)
  const overlayPane = useRef<HTMLDivElement>(null)
  const overlayId = useId()
  const heading = useId()

  function apply(text: string) {
    setAppliedText(text)
    setPhase('ready')
  }

  function changeSample() {
    const sample = appliedText === firstSample ? secondSample : firstSample
    setDraft(sample)
    apply(sample)
  }

  function chooseWord(word: OcrWordRow) {
    setSelected(word.id)
    setDestination(saved[word.id] ?? 'word')
    picker.current?.showModal()
  }

  const results: OcrResults = phase === 'error'
    ? { status: 'error', onRetry: () => apply(draft) }
    : phase === 'loading'
      ? { status: 'loading' }
      : {
          status: 'ready',
          words: dictionary.filter((entry) => appliedText.includes(entry.term)).map((entry) => ({
            id: entry.term, term: entry.term, reading: entry.reading,
            meaning: entry.meaning[locale], saved: Object.hasOwn(saved, entry.term),
          })),
        }
  const list = { locale, results, onAdd: chooseWord }
  const sampleAction = (
    <Button type="button" onClick={changeSample} data-testid="desktop-sample-read">
      <Icon icon={capture} aria-hidden="true" />{copy.capture}
    </Button>
  )
  return (
    <div className="mx-auto w-full max-w-5xl p-3 text-foreground sm:p-6" lang={locale}>
      {overlayOnly
        ? <OcrResultOverlay {...list} source={appliedText} onHide={() => setOverlayOnly(false)} footer={sampleAction} />
        : <section className="grid gap-6 rounded-xl border border-border bg-background p-4 sm:p-6">
            <header>
              <h2 className="text-lg font-bold">{copy.title}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{copy.sampleHint}</p>
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <Button type="button" variant="outline" popoverTarget={overlayId}
                  data-testid="desktop-overlay-show">
                  <Icon icon={overlay} aria-hidden="true" />{copy.overlay}
                </Button>
                {sampleAction}
              </div>
            </header>
            <OcrTextEditor locale={locale} value={draft} onChange={setDraft} onApply={() => apply(draft)}
              onClear={() => { setDraft(''); apply('') }} />
            <OcrWordList {...list} />
            <div id={overlayId} ref={overlayPane} popover="manual" aria-label={copy.overlay}
              className="fixed inset-auto right-3 bottom-3 m-0 max-h-[90dvh] w-[min(32rem,calc(100%_-_1.5rem))] overflow-y-auto rounded-xl bg-transparent p-0 text-foreground shadow-xl">
              <OcrResultOverlay {...list} source={appliedText} onHide={() => overlayPane.current?.hidePopover()} />
            </div>
          </section>}
      <dialog ref={picker} aria-labelledby={heading}
        className="fixed inset-0 m-auto w-[min(24rem,calc(100%_-_2rem))] overscroll-contain rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/45">
        <form method="dialog" className="grid gap-4" onSubmit={() => {
          setSaved((current) => ({ ...current, [selected]: destination }))
        }}>
          <h2 id={heading} className="font-semibold">{copy.destination} · <span lang="ja">{selected}</span></h2>
          <label className="flex cursor-pointer items-center gap-2 rounded-md border border-border p-3">
            <input className="ds-control" type="radio" name="destination" checked={destination === 'word'} onChange={() => setDestination('word')}
              data-testid="desktop-destination-word" />{copy.wordOnly}
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-md border border-border p-3">
            <input className="ds-control" type="radio" name="destination" checked={destination === 'book'} onChange={() => setDestination('book')}
              data-testid="desktop-destination-book" />
            <span>{copy.toBook}<small className="block text-muted-foreground">{copy.exampleBook}</small></span>
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => picker.current?.close()}
              data-testid="desktop-destination-cancel">{copy.cancel}</Button>
            <Button type="submit" data-testid="desktop-destination-save">{copy.save}</Button>
          </div>
        </form>
      </dialog>
    </div>
  )
}

const meta = {
  title: 'Examples/Desktop/Game OCR',
  parameters: { layout: 'fullscreen' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { name: '기본', render: () => <OcrExample /> }
export const Overlay: Story = { render: () => <OcrExample initial="overlay" /> }
export const Loading: Story = { render: () => <OcrExample initial="loading" /> }
export const Empty: Story = { render: () => <OcrExample initial="empty" /> }
export const ErrorState: Story = { name: 'Error', render: () => <OcrExample initial="error" /> }
