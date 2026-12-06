import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { PasswordField } from './fields'

const copy = {
  ko: ['비밀번호', '비밀번호 표시'],
  en: ['Password', 'Show password'],
  ja: ['パスワード', 'パスワードを表示'],
}

const meta = { title: 'UI/Form/Password Field', component: PasswordField, tags: ['autodocs'],
  args: { label: '', toggleLabel: '', name: 'password' }, argTypes: { disabled: { control: 'boolean' } },
  render: function Preview(args) {
    const [label, toggleLabel] = copy[useLocale()]
    return <div className="max-w-sm"><PasswordField {...args} label={label} toggleLabel={toggleLabel} /></div>
  },
} satisfies Meta<typeof PasswordField>
export default meta
export const Default: StoryObj<typeof meta> = {}
