import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { StatusDot } from './status-dot'

const copy = {
  ko: { saved: '동기화 완료', waiting: '연결 대기', error: '동기화 실패' },
  en: { saved: 'Synced', waiting: 'Waiting for connection', error: 'Sync failed' },
  ja: { saved: '同期済み', waiting: '接続待ち', error: '同期失敗' },
}
const meta = { title: 'UI/Data/Status Dot', component: StatusDot, tags: ['autodocs'] } satisfies Meta<typeof StatusDot>
export default meta
export const SyncStates: StoryObj = {
  render: function Preview() {
    const text = copy[useLocale()]
    return <div className="flex flex-wrap items-center gap-5"><StatusDot tone="success" label={text.saved} />
      <StatusDot tone="warning" label={text.waiting} /><StatusDot tone="danger" label={text.error} /></div>
  },
}
