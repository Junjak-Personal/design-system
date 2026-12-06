import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import teamIcon from '../../patterns/landing/assets/nivoca-icon.webp'
import { Avatar } from './avatar'

const names = { ko: '김하늘', en: 'Robin Kim', ja: '佐藤 葵' }
const meta = {
  title: 'UI/Data/Avatar', component: Avatar, tags: ['autodocs'],
  parameters: { layout: 'centered' }, args: { name: '', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: function Preview({ name, ...args }) {
    const locale = useLocale()
    return <Avatar {...args} name={name || names[locale]} />
  },
} satisfies Meta<typeof Avatar>
export default meta
type Story = StoryObj<typeof meta>
export const Initials: Story = {}
export const Image: Story = { args: { name: 'NiVoca', src: teamIcon } }
export const ImageFailure: Story = { args: { src: 'data:image/png;base64,AA==' } }
