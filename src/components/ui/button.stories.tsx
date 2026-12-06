import { Icon } from '@iconify/react'
import edit from '@iconify-icons/material-symbols/edit-outline'
import save from '@iconify-icons/material-symbols/save-outline'
import check from '@iconify-icons/material-symbols/check-circle-outline'
import info from '@iconify-icons/material-symbols/info-outline'
import warning from '@iconify-icons/material-symbols/warning-outline'
import remove from '@iconify-icons/material-symbols/delete-outline'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, type ButtonTone } from './button'
import { LoadingButton } from './loading-button'
import { Tooltip } from './tooltip'
import { useLocale } from '../../locale'

const labels = {
  ko: { save: '저장', cancel: '취소', edit: '편집', saved: '저장됨', remove: '삭제', success: '승인', warning: '검토', info: '상세 보기', busy: '저장 중', disabled: '사용 불가', tone: '역할', size: '크기' },
  en: { save: 'Save', cancel: 'Cancel', edit: 'Edit', saved: 'Saved', remove: 'Delete', success: 'Approve', warning: 'Review', info: 'Details', busy: 'Saving', disabled: 'Disabled', tone: 'Role', size: 'Size' },
  ja: { save: '保存', cancel: 'キャンセル', edit: '編集', saved: '保存しました', remove: '削除', success: '承認', warning: '確認', info: '詳細', busy: '保存中', disabled: '無効', tone: '役割', size: 'サイズ' },
}
const roles = [
  ['primary', 'save', save], ['secondary', 'edit', edit], ['success', 'success', check],
  ['info', 'info', info], ['warning', 'warning', warning], ['danger', 'remove', remove],
] as const satisfies ReadonlyArray<readonly [ButtonTone, keyof typeof labels.ko, typeof edit]>
const sizes = [['xs', 'icon-xs'], ['sm', 'icon-sm'], ['md', 'icon'], ['lg', 'icon-lg'], ['xl', 'icon-xl']] as const
const meta = { title: 'UI/Actions/Button', component: Button, tags: ['autodocs'], parameters: { layout: 'centered' },
  argTypes: { tone: { control: 'select', options: roles.map(([tone]) => tone) }, disabled: { control: 'boolean' }, size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] }, variant: { control: 'select', options: ['solid', 'bordered', 'ghost', 'default', 'outline', 'secondary', 'destructive'] } },
} satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  name: '기본', args: { variant: 'default', size: 'default', disabled: false },
  render: function Preview(args) {
    const text = labels[useLocale()]
    const [saved, setSaved] = useState(false)
    if (args.variant === 'ghost') {
      const iconSize = sizes.find(([size]) => size === String(args.size))?.[1] ?? 'icon'
      return <Tooltip content={text.save}><Button {...args} size={iconSize} aria-label={text.save} aria-pressed={saved}
        onClick={() => setSaved(v => !v)} data-testid="button-example-toggle"><Icon icon={saved ? check : save} /></Button></Tooltip>
    }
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

export const SemanticVariants: Story = {
  name: '색상과 표현 방식',
  parameters: { controls: { disable: true } },
  render: function Preview() {
    const text = labels[useLocale()]
    const [selection, setSelection] = useState('')
    return <div className="grid max-w-full gap-3">
      <table className="w-full border-collapse text-start text-sm">
        <thead><tr>{[text.tone, 'Solid', 'Bordered', 'Ghost'].map(title =>
          <th key={title} scope="col" className="border-b px-1.5 pb-2 text-start font-medium text-muted-foreground sm:px-3">{title}</th>)}</tr></thead>
        <tbody>{roles.map(([tone, action, icon]) => <tr key={tone} className="border-b last:border-0">
          <th scope="row" className="px-1.5 py-3 text-start font-mono text-xs font-normal sm:px-3">{tone}</th>
          {(['solid', 'bordered'] as const).map(variant => <td key={variant} className="px-1 sm:px-3">
            <Button variant={variant} tone={tone} size="sm" data-testid={`buttons-${tone}-${variant}`}
              onClick={() => setSelection([text[action], tone, variant].join(' · '))}>{text[action]}</Button>
          </td>)}
          <td className="px-1 sm:px-3"><Tooltip content={text[action]}>
            <Button variant="ghost" tone={tone} size="icon-sm" aria-label={text[action]} data-testid={`buttons-${tone}-ghost`}
              onClick={() => setSelection([text[action], tone, 'ghost'].join(' · '))}><Icon icon={icon} aria-hidden="true" /></Button>
          </Tooltip></td>
        </tr>)}</tbody>
      </table>
      <output className="min-h-5 text-end text-sm text-muted-foreground">{selection}</output>
    </div>
  },
}
export const SizesAndStates: Story = {
  name: '크기와 상태',
  parameters: { controls: { disable: true } },
  render: function Preview() {
    const text = labels[useLocale()]
    const [selection, setSelection] = useState('')
    return <div className="grid gap-4">
      <table className="w-full text-sm"><thead><tr>{[text.size, 'Solid', 'Ghost'].map(title =>
        <th scope="col" key={title} className="border-b p-2 text-start text-muted-foreground">{title}</th>)}</tr></thead>
        <tbody>{sizes.map(([size, iconSize]) => <tr key={size}>
          <th scope="row" className="p-2 text-start font-mono text-xs font-normal">{size}</th>
          <td className="p-2"><Button size={size} data-testid={'buttons-save-' + size} onClick={() => setSelection(text.saved + ' · ' + size)}>{text.save}</Button></td>
          <td className="p-2"><Tooltip content={text.edit}><Button size={iconSize} variant="ghost" aria-label={text.edit} data-testid={'buttons-edit-' + size}
            onClick={() => setSelection(text.edit + ' · ' + size)}><Icon icon={edit} aria-hidden="true" /></Button></Tooltip></td>
        </tr>)}</tbody>
      </table>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <Button variant="bordered" tone="secondary" disabled data-testid="buttons-disabled-example">{text.disabled}</Button>
        <LoadingButton loading loadingLabel={text.busy} data-testid="buttons-busy-example">{text.save}</LoadingButton>
      </div>
      <output className="min-h-5 text-end text-sm text-muted-foreground">{selection}</output>
    </div>
  },
}
