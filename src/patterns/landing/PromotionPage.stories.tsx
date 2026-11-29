import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { NivocaPromotionPage } from './PromotionPage'

const meta = { title: 'Examples/Landing/Promotion Page', parameters: { layout: 'fullscreen' } } satisfies Meta
export default meta
export const Default: StoryObj = { name: '기본', render: function Page() { return <NivocaPromotionPage locale={useLocale()} /> } }
