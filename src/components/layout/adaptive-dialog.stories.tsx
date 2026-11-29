import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { AdaptiveDialog } from './adaptive-dialog'
import { ActionBar } from './app-shell'

const copy = {
  ko: { name: '서재 이름', defaultName: '나의 서재', open: '이름 변경', cancel: '취소', save: '저장', close: '닫기' },
  en: { name: 'Library name', defaultName: 'My library', open: 'Rename', cancel: 'Cancel', save: 'Save', close: 'Close' },
  ja: { name: '本棚の名前', defaultName: '私の本棚', open: '名前を変更', cancel: 'キャンセル', save: '保存', close: '閉じる' },
}
function Rename({ variant = 'sheet' }: { variant?: 'sheet' | 'dialog' }) {
  const text = copy[useLocale()]
  const [name, setName] = useState('')
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  return (
    <div className="mx-auto flex max-w-md items-center justify-between gap-4 rounded-xl border bg-card p-4">
      <span data-testid="dialog-name-output">{name || text.defaultName}</span>
      <Button type="button" variant="outline" data-testid="dialog-name-open"
        onClick={() => { setDraft(name || text.defaultName); setOpen(true) }}>{text.open}</Button>
      <AdaptiveDialog open={open} onOpenChange={setOpen} title={text.open} closeLabel={text.close} variant={variant}>
        <form className="grid gap-4" onSubmit={event => {
          event.preventDefault()
          if (!draft.trim()) return
          setName(draft.trim())
          setOpen(false)
        }}>
          <label className="grid gap-2 text-sm">{text.name}
            <Input required value={draft} onChange={event => setDraft(event.target.value)} data-testid="dialog-name-input" />
          </label>
          <ActionBar secondary={<Button type="button" variant="outline" data-testid="dialog-name-cancel" onClick={() => setOpen(false)}>{text.cancel}</Button>}
            primary={<Button type="submit" disabled={!draft.trim()} data-testid="dialog-name-save">{text.save}</Button>} />
        </form>
      </AdaptiveDialog>
    </div>
  )
}
const meta = { title: 'UI/Overlay/Adaptive Dialog', component: Rename, argTypes: { variant: { control: 'inline-radio', options: ['sheet', 'dialog'] } } } satisfies Meta<typeof Rename>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본', args: { variant: 'sheet' } }
export const Dialog: Story = { args: { variant: 'dialog' } }
export const Focus: Story = {
  tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByTestId('dialog-name-open')
    await userEvent.click(opener)
    await expect(canvas.getByRole('dialog')).toBeVisible()
    await userEvent.click(canvas.getByTestId('dialog-panel-close'))
    await waitFor(() => expect(opener).toHaveFocus())
    await userEvent.click(opener)
    const input = canvas.getByTestId('dialog-name-input')
    await fireEvent.input(input, { target: { value: 'Atlas' } })
    await userEvent.click(canvas.getByTestId('dialog-name-save'))
    await expect(canvas.getByTestId('dialog-name-output')).toHaveTextContent('Atlas')
  },
}
