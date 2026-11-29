import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../ui/button'
import { useLocale } from '../../locale'
import { DeviceFrame, PromotionCta, PromotionFeature, PromotionFooter, PromotionHeader, PromotionHero } from './sections'

const words = {
  ko: { title: '한곳에 모은 제품 이야기', lead: '제품을 소개하는 첫 화면에 특징과 대표 이미지를 배치하세요.', feature: '주요 기능', featureText: '앱 화면과 함께 기능이 어떻게 작동하는지 보여 주세요.', try: '제품 페이지 보기', nav: '페이지 메뉴', terms: '개인정보 처리방침', more: '제품을 더 알아보세요', support: '지원', window: '미리보기', caption: '브랜드 스튜디오' },
  en: { title: 'A home for your product', lead: 'Introduce your product with a headline and a preview of the experience.', feature: 'Product features', featureText: 'Show a feature in context beside a view of the app.', try: 'View the product page', nav: 'Page navigation', terms: 'Privacy policy', more: 'Explore the product', support: 'Support', window: 'Preview', caption: 'Brand studio' },
  ja: { title: '製品の魅力をひとつのページに', lead: '見出しと画面のプレビューで、製品の特徴を紹介しましょう。', feature: '主な機能', featureText: 'アプリの画面を添えて、機能の使い方を伝えましょう。', try: '製品ページを見る', nav: 'ページメニュー', terms: 'プライバシーポリシー', more: '製品をもっと知る', support: 'サポート', window: 'プレビュー', caption: 'ブランドスタジオ' },
}

const productUrl = 'https://nivoca-landing.jun-devlog.win/'
const sections = ['Hero', 'Feature', 'Call to action', 'Header', 'Footer', 'Device frame'] as const
interface PreviewProps {
  section: typeof sections[number]
  heading?: string
  mediaPosition: 'start' | 'end'
  device: 'phone' | 'window'
}

function SectionPreview({ section, heading, mediaPosition, device }: PreviewProps) {
  const copy = words[useLocale()]
  const action = <Button asChild><a href={productUrl} target="_blank" rel="noopener noreferrer" data-testid="promotion-preview-open">{copy.try}</a></Button>
  const screen = (
    <DeviceFrame variant={device} className={device === 'phone' ? 'max-w-72' : 'max-w-2xl'}>
      <div className="flex min-h-48 flex-col gap-4 bg-card p-6 text-foreground">
        <span className="text-sm text-muted-foreground">{copy.caption}</span>
        <h3 className="text-xl font-semibold">{copy.window}</h3>
        <div className="grid grow grid-cols-3 overflow-hidden rounded-lg" aria-hidden="true">
          <div className="bg-primary" /><div className="bg-muted" /><div className="bg-secondary border-l border-border" />
        </div>
      </div>
    </DeviceFrame>
  )
  const links = [{ label: copy.feature, href: productUrl + '#collect', target: '_blank' }]
  switch (section) {
    case 'Hero': return <PromotionHero heading={heading || copy.title} description={copy.lead} actions={action} media={screen} mediaWidth={device === 'phone' ? 'phone' : 'wide'} />
    case 'Feature': return <PromotionFeature label={copy.caption} heading={heading || copy.feature} description={copy.featureText} media={screen} mediaPosition={mediaPosition} />
    case 'Call to action': return <PromotionCta heading={heading || copy.more} description={copy.lead} actions={action} />
    case 'Header': return <PromotionHeader brand="NiVoca" brandHref={productUrl} links={links} navLabel={copy.nav} action={action} />
    case 'Footer': return <PromotionFooter brand="NiVoca" description={copy.lead} navLabel={copy.nav}
      groups={[{ heading: copy.support, links: [{ label: copy.terms, href: productUrl + 'privacy_policy/', target: '_blank' }] }]} />
    case 'Device frame': return <div className="flex justify-center p-8">{screen}</div>
  }
}

const meta = {
  title: 'UI/Promotion/Sections', component: SectionPreview, tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { section: 'Hero', mediaPosition: 'end', device: 'window', heading: '' },
  argTypes: { section: { control: false }, heading: { control: 'text' },
    mediaPosition: { control: 'radio', options: ['start', 'end'] }, device: { control: 'radio', options: ['phone', 'window'] } },
} satisfies Meta<typeof SectionPreview>
export default meta
type Story = StoryObj<typeof meta>
export const Hero: Story = { name: 'Hero' }
export const Feature: Story = { args: { section: 'Feature' } }
export const CallToAction: Story = { args: { section: 'Call to action' } }
export const Header: Story = { args: { section: 'Header' } }
export const Footer: Story = { args: { section: 'Footer' } }
export const Frame: Story = { args: { section: 'Device frame' } }
