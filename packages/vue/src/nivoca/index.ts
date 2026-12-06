export { default as WordCard } from './WordCard.vue'
export { default as ClozeQuizCard } from './ClozeQuizCard.vue'
export { default as DailyQuiz } from './DailyQuiz.vue'
export { default as OcrTextEditor } from './OcrTextEditor.vue'
export { default as OcrWordList } from './OcrWordList.vue'
export { default as OcrResultOverlay } from './OcrResultOverlay.vue'
export { default as WordDetail } from './WordDetail.vue'
export { default as StoreBadge } from './StoreBadge.vue'
export { default as LandingHero } from './LandingHero.vue'
export { default as NivocaPromotionPage } from './NivocaPromotionPage.vue'
export { default as NivocaSettings } from './NivocaSettings.vue'
export { default as DeviceFrame } from '../promotion/DeviceFrame.vue'
export type {
  ClozeQuestion,
  DailyQuizState,
  QuizChoice,
  QuizRating,
} from '../../../../src/patterns/app/quiz-types'
export type { OcrWordRow, OcrResults } from '../../../../src/patterns/desktop/ocr-types'
export type {
  WordDetailEntry,
  WordDetailExample,
  WordDetailKanji,
  WordDetailState,
} from '../../../../src/patterns/app/word-detail/word-types'
export type WordCardProps = InstanceType<(typeof import('./WordCard.vue'))['default']>['$props']
export type NivocaSettingsProps = InstanceType<(typeof import('./NivocaSettings.vue'))['default']>['$props']
export type WordDetailProps = InstanceType<(typeof import('./WordDetail.vue'))['default']>['$props']
