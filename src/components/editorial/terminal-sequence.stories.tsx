import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { TerminalSequence } from './terminal-sequence'

const copy = {
  ko: ['✔ 빌드 완료', '인덱스를 열었습니다.'],
  en: ['✔ Build complete', 'Index ready.'],
  ja: ['✔ ビルド完了', 'インデックスを開きました。'],
} as const
const meta = {
  title: 'UI/Editorial/Terminal Sequence', component: TerminalSequence,
  args: { lines: [] },
  render: function Sequence() {
    const [build, ready] = copy[useLocale()]
    return <TerminalSequence className="mx-auto max-w-lg" lines={[
      { kind: 'command', text: '> pnpm build' },
      { kind: 'success', text: build },
      { kind: 'output', text: ready },
    ]} />
  },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof TerminalSequence>
export default meta
export const Default: StoryObj<typeof meta> = {}
