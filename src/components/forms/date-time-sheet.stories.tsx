import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { DateTimeSheet } from './date-time-sheet'

const copy = {
  ko: { title: '소비 일시 변경', dateLabel: '날짜', timeLabel: '시간', cancelLabel: '취소', closeLabel: '닫기', applyLabel: '적용' },
  en: { title: 'Edit expense date and time', dateLabel: 'Date', timeLabel: 'Time', cancelLabel: 'Cancel', closeLabel: 'Close', applyLabel: 'Apply' },
  ja: { title: '支出日時を変更', dateLabel: '日付', timeLabel: '時刻', cancelLabel: 'キャンセル', closeLabel: '閉じる', applyLabel: '適用' },
}

function ExpenseDateTime() {
  const labels = copy[useLocale()]
  const [value, setValue] = useState('2025-07-19T00:05')
  const [open, setOpen] = useState(false)
  return <div className="flex flex-wrap items-center gap-3">
    <time dateTime={value}>{value.replace('T', ' ')}</time>
    <Button type="button" variant="outline" data-testid="expense-datetime-open" onClick={() => setOpen(true)}>{labels.title}</Button>
    <DateTimeSheet {...labels} value={value} onValueChange={setValue} open={open} onOpenChange={setOpen} />
  </div>
}

const meta = { title: 'UI/Forms/Date Time Sheet', component: ExpenseDateTime } satisfies Meta<typeof ExpenseDateTime>
export default meta
export const Default: StoryObj<typeof meta> = {}
