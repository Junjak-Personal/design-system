import type { Meta, StoryObj } from '@storybook/react-vite'
import { LayoutExample } from './page-layout.example'

const meta = { title: 'UI/Layout/Page Layout', component: LayoutExample, args: { show: 'page' }, parameters: { layout: 'fullscreen' },
  argTypes: { show: { table: { disable: true } }, sticky: { control: 'boolean' }, compactFooter: { control: 'boolean' } },
} satisfies Meta<typeof LayoutExample>
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본' }
