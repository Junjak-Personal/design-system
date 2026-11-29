import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { LandingHero, StoreBadge } from './LandingHero'

const meta = {
  title: 'Examples/Landing/Hero',
  component: LandingHero,
  parameters: { layout: 'fullscreen' },
  argTypes: { locale: { control: false } },
} satisfies Meta<typeof LandingHero>

export default meta

export const Default: StoryObj<typeof LandingHero> = {
  name: '기본',
  render: function HeroPreview() {
    const locale = useLocale()
    return <LandingHero locale={locale} />
  },
}

export const StoreBadges: StoryObj<typeof LandingHero> = {
  name: '스토어 링크',
  render: function StoreLinksPreview() {
    const locale = useLocale()
    return (
      <div className="flex flex-wrap items-center justify-center gap-4 p-8">
        <StoreBadge kind="appstore" locale={locale} />
        <StoreBadge kind="android" locale={locale} />
        <StoreBadge kind="desktop" locale={locale} />
      </div>
    )
  },
}
