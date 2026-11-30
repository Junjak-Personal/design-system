import { Icon } from '@iconify/react'
import edit from '@iconify-icons/material-symbols/edit-outline'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './button'
import { Tooltip } from './tooltip'
import { useLocale } from '../../locale'

const labels = {
  ko: { save: '저장', cancel: '취소', edit: '편집', saved: '저장됨', remove: '삭제' },
  en: { save: 'Save', cancel: 'Cancel', edit: 'Edit', saved: 'Saved', remove: 'Delete' },
  ja: { save: '保存', cancel: 'キャンセル', edit: '編集', saved: '保存しました', remove: '削除' },
}
const meta = { title: 'UI/Actions/Button', component: Button, tags: ['autodocs'], parameters: { layout: 'centered' },
  argTypes: { disabled: { control: 'boolean' }, size: { control: 'select', options: ['sm', 'default', 'lg'] }, variant: { control: 'select', options: ['default','outline','secondary','destructive'] } },
} satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  name: '기본', args: { variant: 'default', size: 'default', disabled: false },
  render: function Preview(args) {
    const text = labels[useLocale()]
    const [saved, setSaved] = useState(false)
    return <Button {...args} onClick={() => setSaved(v => !v)} data-testid="button-example-toggle">{saved ? text.saved : text.save}</Button>
  },
}
export const Actions: Story = {
  render: function Preview() {
    const text = labels[useLocale()]
    const [value, setValue] = useState('')
    return <div className="grid gap-4"><div className="flex flex-wrap items-center justify-end gap-2">
      <Tooltip content={text.edit}>
        <Button variant="ghost" size="icon" aria-label={text.edit} data-testid="actions-edit-open" onClick={() => setValue(text.edit)}><Icon icon={edit} aria-hidden="true" /></Button>
      </Tooltip>
      <Button variant="outline" data-testid="actions-edit-cancel" onClick={() => setValue('')}>{text.cancel}</Button>
      <Button data-testid="actions-edit-save" onClick={() => setValue(text.saved)}>{text.save}</Button>
    </div><output className="min-h-5 text-end text-sm text-muted-foreground">{value}</output></div>
  },
}
