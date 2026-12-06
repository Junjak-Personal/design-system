import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import dictionary from '../../patterns/landing/assets/dictionary.webp'
import saved from '../../patterns/landing/assets/saved-words.webp'
import { useLocale } from '../../locale'
import { PhotoLightbox, PhotoTile } from './index'

const copy = {
  ko: { title: '앱 스크린샷', names: ['사전 검색', '저장한 단어'], cover: '커버' },
  en: { title: 'App screenshots', names: ['Dictionary search', 'Saved words'], cover: 'Cover' },
  ja: { title: 'アプリのスクリーンショット', names: ['辞書検索', '保存した単語'], cover: 'カバー' },
}

function Gallery() {
  const [index, setIndex] = useState<number | null>(null)
  const text = copy[useLocale()]
  const photos = [dictionary, saved].map((src, i) => ({ id: i, src, alt: text.names[i], caption: text.names[i] }))
  return <section aria-label={text.title}>
    <div className="grid max-w-md grid-cols-2 gap-3">
      {photos.map((photo, i) => <button key={photo.id} type="button" aria-label={photo.alt} data-testid={'gallery-photo-open-' + i}
        className="rounded-lg border border-border bg-card p-0" onClick={() => setIndex(i)}>
        <PhotoTile {...photo} ordinal={i + 1} coverLabel={i === 0 ? text.cover : undefined} />
      </button>)}
    </div>
    <PhotoLightbox title={text.title} photos={photos} index={index} onIndexChange={setIndex} />
  </section>
}
const meta = { title: 'UI/Media/Photo gallery', component: PhotoLightbox, tags: ['autodocs'] } satisfies Meta<typeof PhotoLightbox>
export default meta
export const Screenshots: StoryObj = { render: () => <Gallery /> }
