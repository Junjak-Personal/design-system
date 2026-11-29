import type { Meta, StoryObj } from '@storybook/react-vite'
import { LayoutExample } from './page-layout.example'

const meta = { title: 'UI/Layout/Header', component: LayoutExample, args: { show: 'header' }, parameters: { layout: 'fullscreen' },
  argTypes: { show: { table: { disable: true } }, sticky: { control: 'boolean' }, compactFooter: { table: { disable: true } } },
} satisfies Meta<typeof LayoutExample>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Compact: Story = { decorators: [Story => <div className="max-w-sm"><Story /></div>] }
