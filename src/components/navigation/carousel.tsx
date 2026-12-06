import { useRef, useState, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import left from '@iconify-icons/material-symbols/chevron-left'
import right from '@iconify-icons/material-symbols/chevron-right'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'

const copy = {
  ko: { previous: '이전 카드', next: '다음 카드', slide: '카드' },
  en: { previous: 'Previous card', next: 'Next card', slide: 'Card' },
  ja: { previous: '前のカード', next: '次のカード', slide: 'カード' },
}

export function Carousel({ label, slides }: { label: string; slides: readonly { id: string; content: ReactNode }[] }) {
  const track = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState(slides[0]?.id)
  const text = copy[useLocale()]
  const active = Math.max(0, slides.findIndex(item => item.id === activeId))
  if (!slides.length) return null
  function go(index: number) {
    const node = track.current
    const slide = node?.children[index]
    if (!node || !slide) return
    node.scrollBy({ left: slide.getBoundingClientRect().left - node.getBoundingClientRect().left, behavior: 'instant' })
    sync()
  }
  function sync() {
    const node = track.current
    if (!node || !node.clientWidth) return
    const index = Math.round(Math.abs(node.scrollLeft) / node.clientWidth)
    setActiveId(slides[index]?.id)
  }
  return <section aria-label={label} className="grid min-w-0 gap-3">
    <div ref={track} tabIndex={0} aria-label={label} role="group" onScroll={sync} data-testid="carousel-cards-scroll"
      className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-lg">
      {slides.map((slide, index) => <div key={slide.id} role="group" aria-label={text.slide + ' ' + (index + 1) + ' / ' + slides.length}
        className="w-full min-w-0 shrink-0 snap-start">{slide.content}</div>)}
    </div>
    {slides.length > 1 && <div className="flex flex-wrap items-center justify-end gap-2">
      <span aria-live="polite" aria-atomic="true" className="me-auto text-sm tabular-nums">{active + 1} / {slides.length}</span>
      {slides.map((slide, i) => <Button key={slide.id} size="icon-sm" variant="outline" aria-label={text.slide + ' ' + (i + 1)}
        aria-current={active === i ? 'true' : undefined} data-testid={'carousel-card-select-' + i}
        className="aria-current:border-primary aria-current:bg-secondary" onClick={() => go(i)}>{i + 1}</Button>)}
      <Button variant="outline" size="icon-sm" aria-label={text.previous} aria-disabled={active === 0} className="aria-disabled:opacity-40"
        data-testid="carousel-card-previous" onClick={() => go(active - 1)}><Icon icon={left} className="rtl:rotate-180" /></Button>
      <Button variant="outline" size="icon-sm" aria-label={text.next} aria-disabled={active === slides.length - 1} className="aria-disabled:opacity-40"
        data-testid="carousel-card-next" onClick={() => go(active + 1)}><Icon icon={right} className="rtl:rotate-180" /></Button>
    </div>}
  </section>
}
