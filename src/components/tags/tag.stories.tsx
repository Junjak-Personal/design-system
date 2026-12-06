import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { Tag } from './tag'

const copy = {
  ko: { tag: '산책', restore: '태그 복원' },
  en: { tag: 'Walking', restore: 'Restore tag' },
  ja: { tag: '散歩', restore: 'タグを戻す' },
}

function TagExample({ removable }: { removable: boolean }) {
  const text = copy[useLocale()]
  const [present, setPresent] = useState(true)
  if (!removable) return <Tag label={text.tag} />
  return present ? <Tag label={text.tag} onRemove={() => setPresent(false)} /> :
    <Button size="sm" variant="outline" onClick={() => setPresent(true)} data-testid="tag-item-restore">{text.restore}</Button>
}

const meta = { title: 'UI/Data/Tag', component: TagExample, args: { removable: false } } satisfies Meta<typeof TagExample>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
export const Removable: Story = { args: { removable: true } }
