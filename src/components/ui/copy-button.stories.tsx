import type { Meta, StoryObj } from '@storybook/react-vite'
import { version } from '../../../package.json'
import { useLocale } from '../../locale'
import { CopyButton } from './copy-button'

const copy = {
  ko: '설치 명령 복사', en: 'Copy install command', ja: 'インストールコマンドをコピー',
}
const command = 'pnpm add @junjak-personal/design-system@' + version
const meta = { title: 'UI/Actions/Copy Button', component: CopyButton, tags: ['autodocs'], args: { text: command } } satisfies Meta<typeof CopyButton>
export default meta
export const InstallCommand: StoryObj<typeof meta> = {
  render: function Preview(args) {
    const label = copy[useLocale()]
    return <div className="grid max-w-xl gap-3 rounded-lg border bg-card p-4">
      <code className="wrap-anywhere font-mono text-sm">{args.text}</code>
      <CopyButton {...args} label={label} />
    </div>
  },
}
