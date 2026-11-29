import type { Meta, StoryObj } from '@storybook/react-vite'
import { LayoutExample } from './page-layout.example'

const meta = { title: 'UI/Layout/Footer', component: LayoutExample, args: { show: 'footer' }, parameters: { layout: 'fullscreen' },
  argTypes: { show: { table: { disable: true } }, compactFooter: { control: 'boolean' }, sticky: { table: { disable: true } } },
} satisfies Meta<typeof LayoutExample>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Compact: Story = { args: { compactFooter: true } }
