import type { Meta, StoryObj } from '@storybook/react-vite'
import { localeNames, useLocale } from '../../locale'
import { TextField, TextareaField, SelectField, TimeField } from './fields'
import { formCopy } from './story-copy'

const meta = { title: 'UI/Form/Fields', component: TextField, tags: ['autodocs'] } satisfies Meta<typeof TextField>
export default meta
type Story = StoryObj<typeof TextField>

function FieldsExample({ invalid = false }: { invalid?: boolean }) {
  const locale = useLocale()
  const copy = formCopy[locale]
  return (
    <div className="mx-auto grid max-w-md gap-5 rounded-xl border bg-card p-5">
      <TextField name="workspace" label={copy.name} description={copy.nameHint} error={invalid ? copy.nameError : undefined} required />
      <TextareaField name="notes" label={copy.notes} />
      <SelectField name="language" label={copy.language} defaultValue={locale}>
        {Object.entries(localeNames).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </SelectField>
      <TimeField name="time" label={copy.time} defaultValue="09:30" />
    </div>
  )
}

export const Default: Story = { name: '기본', args: { label: '' }, render: () => <FieldsExample /> }
export const ErrorState: Story = { args: { label: '' }, render: () => <FieldsExample invalid /> }
