import type { Locale } from '../../lib/locale'

export const appStores = {
  appstore: {
    name: 'App Store',
    caption: { ko: '다운로드', en: 'Download on the', ja: 'ダウンロード' },
    href: 'https://apps.apple.com/kr/app/nivoca/id6769042671',
  },
  android: {
    name: 'Android Beta',
    caption: { ko: '베타 테스터 모집', en: 'Join the beta', ja: 'ベータテスター募集' },
    href: 'https://nivoca-landing.jun-devlog.win/beta',
  },
  desktop: {
    name: 'macOS · Windows',
    caption: { ko: '데스크톱 다운로드', en: 'Download for desktop', ja: 'デスクトップ版を入手' },
    href: 'https://nivoca-landing.jun-devlog.win/desktop',
  },
}

export const heroText = {
  ko: {
    title: '일본어 단어장',
    lead: '공부하다 만난 단어를 모아 보세요. 뜻과 예문을 찾아보고, 저장한 단어는 퀴즈로 복습할 수 있어요.',
    imageAlt: '저장한 단어 목록 화면',
  },
  en: {
    title: 'Japanese vocabulary',
    lead: 'Capture from the dictionary, a photo, or pasted text. Understand it through examples and kanji. Review it with quizzes. Built by a developer who passed JLPT N1 and studied in Japan.',
    imageAlt: 'Saved words screen',
  },
  ja: {
    title: '日本語の単語帳',
    lead: '勉強中に出会った単語を集めましょう。意味や例文を調べて、保存した単語をクイズで復習できます。',
    imageAlt: '保存した単語の一覧画面',
  },
} satisfies Record<Locale, { title: string; lead: string; imageAlt: string }>
