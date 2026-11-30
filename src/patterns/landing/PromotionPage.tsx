import { useId } from 'react'
import { Button } from '../../components/ui/button'
import { DeviceFrame, PromotionCta, PromotionFeature, PromotionFooter, PromotionHeader } from '../../components/promotion'
import type { Locale } from '../../locale'
import { LandingHero, StoreLinks } from './LandingHero'
import logo from './assets/nivoca-logo.webp?no-inline'
import dictionary from './assets/dictionary.webp?no-inline'
import quiz from './assets/quiz.webp?no-inline'

const site = 'https://nivoca-landing.jun-devlog.win'
const copy = {
  ko: {
    navigation: '주 메뉴', footer: '하단 메뉴', intro: '앱 소개', download: '앱 다운로드', desktop: '데스크톱', contact: '문의하기',
    dictionary: ['사전 검색', '일본어 단어를 검색해요', '로마자로 입력해도 ', '히라가나로 바뀌어 검색', '할 수 있어요. 단어를 저장하면 읽는 법, 뜻, JLPT 레벨도 함께 담겨요.', '「食べる」의 읽기와 뜻을 보여 주는 사전 검색 결과'],
    quiz: ['퀴즈', '일일 퀴즈 세션', '단어 카드, ', '예문 빈칸 채우기, 뜻을 보고 쓰기', '로 얼마나 기억하는지 확인해 보세요.', '예문 빈칸 채우기 퀴즈 화면'],
    cta: 'NiVoca로 공부해 보세요', lead: '쓰면서 불편한 점이나 필요한 기능이 있으면 언제든 의견을 남겨 주세요.',
    tagline: '일본어 단어장 · 사전 · 퀴즈', support: '지원', privacy: '개인정보 처리방침', guides: '사용 가이드', ai: 'AI 사용 가이드', extension: '브라우저 확장 가이드',
  },
  en: {
    navigation: 'Main navigation', footer: 'Footer navigation', intro: 'Overview', download: 'Download', desktop: 'Desktop', contact: 'Contact us',
    dictionary: ['Dictionary search', 'Search Japanese words', 'Pick a result and the ', 'reading, meaning, and JLPT level', ' are saved with it.', 'Dictionary results for 食べる showing its reading and meaning'],
    quiz: ['Quiz', 'Daily quiz sessions', 'The FSRS algorithm works out ', 'when each word is due', '. Answer Again / Hard / Good / Easy and the interval moves with you.', 'Example sentence cloze quiz screen'],
    cta: 'Try it, then tell me what is missing', lead: 'If something is missing or gets in your way, say so — it goes into the next build.',
    tagline: 'Japanese vocabulary, dictionary, spaced-repetition quizzes.', support: 'Support', privacy: 'Privacy policy', guides: 'Guides', ai: 'AI guide', extension: 'Browser extension guide',
  },
  ja: {
    navigation: 'メインメニュー', footer: 'フッターメニュー', intro: 'アプリ紹介', download: 'ダウンロード', desktop: 'デスクトップ', contact: 'お問い合わせ',
    dictionary: ['辞書検索', '日本語の単語を調べる', 'ローマ字で入力しても、', 'ひらがなに変換して検索', 'できます。単語を保存すると、読み方・意味・JLPTのレベルも一緒に記録されます。', '「食べる」の読み方と意味を表示する辞書の検索結果'],
    quiz: ['クイズ', '毎日の復習クイズ', '単語カードや', '例文の穴埋め、意味を見て書く問題', 'で、覚えた単語を確認できます。', '例文の穴埋めクイズの画面'],
    cta: 'NiVocaで勉強してみませんか', lead: '使いにくい点やご要望があれば、いつでもお知らせください。',
    tagline: '日本語単語帳・辞書・復習クイズ', support: 'サポート', privacy: 'プライバシーポリシー', guides: '使い方ガイド', ai: 'AI利用ガイド', extension: 'ブラウザ拡張ガイド',
  },
} as const

export function NivocaPromotionPage({ locale }: { locale: Locale }) {
  const id = useId()
  const text = copy[locale]
  const productLinks = [
    { label: text.intro, href: '#' + id + '-features' },
    { label: text.download, href: '#' + id + '-download' },
    { label: text.desktop, href: site + '/desktop', target: '_blank' },
  ]
  const footerGroups = [
    { heading: 'NiVoca', links: productLinks },
    { heading: text.guides, links: [
      { label: text.ai, href: site + '/guide/ai/', target: '_blank' },
      { label: text.extension, href: site + '/guide/extension/', target: '_blank' },
    ] },
    { heading: text.support, links: [
      { label: text.contact, href: site + '/contact', target: '_blank' },
      { label: text.privacy, href: site + '/privacy_policy/', target: '_blank' },
    ] },
  ]
  const brand = <img src={logo} alt="NiVoca" width={240} height={59} />
  return (
    <div className="ds-theme" data-appearance="dark" lang={locale} id={id + '-top'}>
      <PromotionHeader brand={brand} brandHref={'#' + id + '-top'} navLabel={text.navigation} links={productLinks}
        action={<Button asChild><a href={site + '/contact'} target="_blank" rel="noopener noreferrer" data-testid="promotion-contact-open">{text.contact}</a></Button>} />
      <main>
        <LandingHero locale={locale} />
        {(['dictionary', 'quiz'] as const).map((key) => {
          const [label, heading, before, emphasis, after, alt] = text[key]
          return <PromotionFeature reveal key={key} id={id + (key === 'dictionary' ? '-features' : '-quiz')}
            label={label} heading={heading} description={<>{before}<strong>{emphasis}</strong>{after}</>}
            mediaPosition={key === 'dictionary' ? 'end' : 'start'}
            media={<DeviceFrame><img src={key === 'dictionary' ? dictionary : quiz} alt={alt}
              width={640} height={key === 'dictionary' ? 1391 : 1388} loading="lazy" decoding="async" /></DeviceFrame>} />
        })}
        <PromotionCta id={id + '-download'} heading={text.cta} description={text.lead} actions={<StoreLinks locale={locale} placement="download" />} />
      </main>
      <PromotionFooter brand={brand} description={text.tagline} navLabel={text.footer} groups={footerGroups} legal="© 2026 NiVoca. All rights reserved." />
    </div>
  )
}
