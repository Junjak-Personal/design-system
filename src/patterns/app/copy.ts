import type { Locale } from '../../lib/locale'

export const copy = {
  ko: {
    quiz: '퀴즈', blank: '빈칸 채우기', blankLabel: '빈칸', progress: '복습 진행도',
    streak: '연속 학습 일수', correct: '정답', incorrect: '오답', next: '다음',
    easy: '쉬움', good: '좋음', again: '다시', complete: '복습 완료', restart: '다시 풀기',
    loading: '퀴즈 덱 준비 중…', error: '퀴즈를 불러오지 못했어요', retry: '다시 시도',
    empty: '복습할 단어가 없어요', show: '읽기와 뜻 펼치기', hide: '읽기와 뜻 접기',
  },
  en: {
    quiz: 'Quiz', blank: 'Fill in the blank', blankLabel: 'blank', progress: 'Review progress',
    streak: 'Day streak', correct: 'Correct', incorrect: 'Incorrect', next: 'Next',
    easy: 'Easy', good: 'Good', again: 'Again', complete: 'Review complete', restart: 'Practice again',
    loading: 'Preparing your deck…', error: 'Couldn’t load the quiz', retry: 'Try again',
    empty: 'No words due for review', show: 'Show reading and meaning', hide: 'Hide reading and meaning',
  },
  ja: {
    quiz: 'クイズ', blank: '空欄を埋めよう', blankLabel: '空欄', progress: '復習の進み具合',
    streak: '連続学習日数', correct: '正解', incorrect: '不正解', next: '次へ',
    easy: '簡単', good: '良い', again: 'もう一度', complete: '復習完了', restart: 'もう一度解く',
    loading: 'クイズを準備中…', error: 'クイズを読み込めませんでした', retry: '再試行',
    empty: '復習する単語はありません', show: '読み方と意味を表示', hide: '読み方と意味を隠す',
  },
} satisfies Record<Locale, Record<string, string>>
