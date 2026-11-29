import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { SegmentedControl, SwitchRow } from './choices'
import { formCopy } from './story-copy'

function ChoicesExample({ disabled = false }: { disabled?: boolean }) {
  const copy = formCopy[useLocale()]
  const [value, setValue] = useState('comfortable')
  return (
    <div className="mx-auto grid max-w-md gap-5 rounded-xl border bg-card p-5">
      <SwitchRow label={copy.digest} description={copy.digestHint} name="digest" disabled={disabled} />
      <SegmentedControl label={copy.density} name="spacing" value={value} disabled={disabled} onValueChange={setValue}
        options={[{ value: 'comfortable', label: copy.comfortable }, { value: 'compact', label: copy.compact }]} />
    </div>
  )
}
const meta = { title: 'UI/Form/Choice Controls', component: ChoicesExample, tags: ['autodocs'] } satisfies Meta<typeof ChoicesExample>
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본' }
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } }
