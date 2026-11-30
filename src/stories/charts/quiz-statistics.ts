// Synthetic daily samples: new cards, reviews, weighted quiz accuracy (%).
export const activity = [
  [5, 12, 61], [8, 17, 65], [4, 16, 62], [7, 20, 66], [3, 14, 70],
  [6, 18, 67], [8, 23, 73], [4, 19, 68], [6, 22, 71], [5, 27, 74],
  [7, 24, 72], [3, 18, 70], [6, 26, 76], [8, 29, 74], [4, 25, 77],
  [5, 28, 73], [7, 31, 79], [4, 24, 76], [6, 29, 78], [5, 32, 81],
  [8, 33, 77], [4, 26, 80], [6, 30, 83], [3, 21, 78], [5, 34, 82],
  [7, 36, 84], [4, 28, 81], [6, 33, 83], [8, 39, 86], [5, 35, 85],
] as const
export const distribution = { learning: 32, relearning: 4, review: 84, pending: 18 }

export const copy = {
  ko: { title: '퀴즈 통계', sample: 'NiVoca 학습 통계 · 예시 데이터', days: ['7일', '30일'], period: '조회 기간', activity: '날짜별 학습량', accuracy: '가중 정답률', distribution: '학습 카드 분포', new: '신규', review: '복습', learning: '학습 중', inReview: '복습 중', pending: '학습 대기', total: '학습한 카드', data: '데이터 표', date: '날짜', count: '카드 수' },
  en: { title: 'Quiz statistics', sample: 'NiVoca study statistics · Sample data', days: ['7 days', '30 days'], period: 'Date range', activity: 'Daily study activity', accuracy: 'Weighted accuracy', distribution: 'Card distribution', new: 'New', review: 'Reviews', learning: 'Learning', inReview: 'In review', pending: 'Waiting to study', total: 'Studied cards', data: 'Data table', date: 'Date', count: 'Cards' },
  ja: { title: 'クイズ統計', sample: 'NiVoca の学習統計・サンプルデータ', days: ['7日', '30日'], period: '集計期間', activity: '日別の学習量', accuracy: '加重正答率', distribution: '学習カードの内訳', new: '新規', review: '復習', learning: '学習中', inReview: '復習中', pending: '学習待ち', total: '学習したカード', data: 'データ表', date: '日付', count: 'カード数' },
}
