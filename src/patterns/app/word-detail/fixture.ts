import type { Locale } from '../../../lib/locale'
import type { WordDetailEntry } from './types'

const words = [
  {
    id: 'spring', term: '春', reading: 'はる', meaning: { ko: '봄', en: 'Spring', ja: '冬と夏の間の季節' },
    strokes: 9, on: 'シュン', kun: 'はる', tag: 'seasons',
    sentence: '春になると、川沿いを歩きます。', ruby: 'はるになると、かわぞいをあるきます。',
    translation: { ko: '봄이 되면 강가를 걷습니다.', en: 'When spring comes, I walk along the river.', ja: '春には川のそばを散歩します。' },
  },
  {
    id: 'flower', term: '花', reading: 'はな', meaning: { ko: '꽃', en: 'Flower', ja: '植物の花' },
    strokes: 7, on: 'カ', kun: 'はな', tag: 'plants',
    sentence: '庭に白い花が咲きました。', ruby: 'にわにしろいはながさきました。',
    translation: { ko: '정원에 흰 꽃이 피었습니다.', en: 'A white flower bloomed in the garden.', ja: '庭で白い花が開きました。' },
  },
  {
    id: 'rain', term: '雨', reading: 'あめ', meaning: { ko: '비', en: 'Rain', ja: '空から降る水滴' },
    strokes: 8, on: 'ウ', kun: 'あめ・あま', tag: 'weather',
  },
] as const

export const demoCopy = {
  ko: { all: '단어 목록', journal: '산책 수첩', saved: '복습할 단어', seasons: '계절', plants: '식물', weather: '날씨', tomorrow: '내일', notStarted: '학습 전', add: '단어장에 추가', close: '닫기' },
  en: { all: 'Words', journal: 'On a walk', saved: 'Words to review', seasons: 'Seasons', plants: 'Plants', weather: 'Weather', tomorrow: 'Tomorrow', notStarted: 'Not started', add: 'Add to wordbook', close: 'Close' },
  ja: { all: '単語一覧', journal: '散歩の手帳', saved: '復習する単語', seasons: '季節', plants: '植物', weather: '天気', tomorrow: '明日', notStarted: '未学習', add: '単語帳に追加', close: '閉じる' },
} as const

export function sampleWords(locale: Locale): WordDetailEntry[] {
  const text = demoCopy[locale]
  return words.map(word => ({
    id: word.id, term: word.term, reading: word.reading, meaning: word.meaning[locale],
    level: 'JLPT N5', createdOn: new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date('2026-03-14')),
    reviewCount: word.id === 'rain' ? 0 : 3, nextReview: word.id === 'rain' ? text.notStarted : text.tomorrow, mastered: false,
    source: word.id === 'rain' ? { kind: 'subscribed' } : { kind: 'owned', books: [{ id: 'journal', label: text.journal }] },
    tags: [{ id: word.tag, label: text[word.tag] }],
    kanji: [{ character: word.term, meaning: word.meaning[locale], strokes: word.strokes, onReading: word.on, kunReading: word.kun }],
    examples: 'sentence' in word ? [{ sentence: word.sentence, reading: word.ruby, meaning: word.translation[locale] }] : [],
    idioms: word.id === 'flower' ? [{
      sentence: '花より団子', reading: 'はなよりだんご',
      meaning: { ko: '꽃보다 경단. 겉치레보다 실속을 중시한다는 말.', en: 'Dumplings over flowers. To value substance over appearance.', ja: '見た目よりも実利を選ぶこと。' }[locale],
    }] : [],
  }))
}
