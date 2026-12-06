import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { LayoutExample } from './page-layout.example'

const meta = { title: 'UI/Layout/Page Layout', component: LayoutExample, args: { show: 'page' }, parameters: { layout: 'fullscreen' },
  argTypes: { show: { table: { disable: true } }, sticky: { control: 'boolean' }, compactFooter: { control: 'boolean' } },
} satisfies Meta<typeof LayoutExample>
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본' }

export const SkipNavigation: StoryObj<typeof meta> = {
  name: '키보드로 본문 이동',
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByTestId('layout-content-skip')
    const previousHash = window.location.hash
    link.focus()
    await expect(link).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('main')).toHaveFocus()
    await expect(window.location.hash).toBe(previousHash)
  },
}
