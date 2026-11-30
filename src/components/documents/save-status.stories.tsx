import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { SaveStatus, type SaveStatusProps } from './save-status'

const states = ['saved', 'dirty', 'saving', 'error', 'offline', 'conflict', 'format'] as const satisfies readonly SaveStatusProps['status'][]

function Preview({ status, draftStored }: { status: SaveStatusProps['status']; draftStored: boolean }) {
  const [retried, setRetried] = useState(false)
  const failure = { ko: '연결이 끊어졌습니다.', en: 'The connection was interrupted.', ja: '接続が切れました。' }[useLocale()]
  if (status === 'error') return retried ? <SaveStatus status="saved" /> : <SaveStatus status="error" message={failure} onRetry={() => setRetried(true)} />
  if (status === 'offline') return <SaveStatus status="offline" draftStored={draftStored} />
  return <SaveStatus status={status} />
}

const meta = {
  title: 'UI/Documents/Save Status', component: Preview, args: { status: 'saved', draftStored: true },
  argTypes: { status: { control: 'select', options: states }, draftStored: { control: 'boolean', if: { arg: 'status', eq: 'offline' } } },
  render: args => <Preview key={args.status} {...args} />,
} satisfies Meta<typeof Preview>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Offline: Story = { args: { status: 'offline' } }
