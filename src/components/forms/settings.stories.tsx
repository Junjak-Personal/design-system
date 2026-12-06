import { useRef, useState } from 'react'
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { z } from 'zod'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { localeNames, useLocale } from '../../locale'
import { Button } from '../ui/button'
import { SegmentedControl, SwitchRow } from './choices'
import { SelectField, TextareaField, TextField, TimeField } from './fields'
import { formCopy } from './story-copy'

function WorkspaceSettings() {
  const locale = useLocale()
  const copy = formCopy[locale]
  const schema = z.object({
    name: z.string().trim().min(1, copy.nameError),
    notes: z.string(), language: z.string(), digest: z.boolean(), time: z.string(), spacing: z.string(),
  }).refine(value => !value.digest || value.time !== '', { path: ['time'], message: copy.timeError })
  const [defaults, setDefaults] = useState<z.input<typeof schema>>(() => ({
    name: '', notes: '', language: locale, digest: false, time: '09:30', spacing: 'comfortable',
  }))
  const [wasSaved, setWasSaved] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const timeRef = useRef<HTMLInputElement>(null)
  const form = useForm({
    defaultValues: defaults,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    onSubmitInvalid: ({ formApi }) => {
      if (formApi.getFieldMeta('name')?.errors.length) nameRef.current?.focus()
      else if (timeRef.current) {
        const trigger = timeRef.current.form?.elements.namedItem(timeRef.current.id + '-trigger')
        if (trigger instanceof HTMLButtonElement) trigger.focus()
      }
    },
    onSubmit: ({ value, formApi }) => {
      const saved = schema.parse(value)
      setDefaults(saved)
      formApi.reset(saved)
      setWasSaved(true)
    },
  })
  return (
    <form className="mx-auto grid max-w-lg gap-5 rounded-xl border border-border bg-card p-5 sm:p-7" aria-label={copy.title}
      noValidate onSubmit={event => { event.preventDefault(); void form.handleSubmit() }}
      onChange={() => setWasSaved(false)} onReset={event => { event.preventDefault(); form.reset(); setWasSaved(false) }}>
      <h2 className="text-2xl font-semibold tracking-tight">{copy.title}</h2>
      <form.Field name="name">{field => <TextField ref={nameRef} name="workspace" label={copy.name} description={copy.nameHint} required
        value={field.state.value} error={field.state.meta.errors[0]?.message}
        onBlur={field.handleBlur} onChange={e => field.handleChange(e.currentTarget.value)} />}</form.Field>
      <form.Field name="notes">{field => <TextareaField name={field.name} label={copy.notes} value={field.state.value}
        onBlur={field.handleBlur} onChange={e => field.handleChange(e.currentTarget.value)} />}</form.Field>
      <form.Field name="language">{field => <SelectField name={field.name} label={copy.language} value={field.state.value}
        onBlur={field.handleBlur} onChange={e => field.handleChange(e.currentTarget.value)}>
        {Object.entries(localeNames).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </SelectField>}</form.Field>
      <form.Field name="spacing">{field => <SegmentedControl name={field.name} label={copy.density} value={field.state.value}
        onValueChange={field.handleChange} options={[
          { value: 'comfortable', label: copy.comfortable }, { value: 'compact', label: copy.compact },
        ]} />}</form.Field>
      <form.Field name="digest">{field => <SwitchRow name={field.name} label={copy.digest} description={copy.digestHint}
        checked={field.state.value} onBlur={field.handleBlur} onChange={e => field.handleChange(e.currentTarget.checked)} />}</form.Field>
      <form.Subscribe selector={state => state.values.digest}>{digest =>
        <form.Field name="time">{field => <TimeField ref={timeRef} name={field.name} label={copy.time} disabled={!digest} required={digest}
          value={field.state.value} error={field.state.meta.errors[0]?.message}
          onBlur={field.handleBlur} onChange={e => field.handleChange(e.currentTarget.value)} />}</form.Field>
      }</form.Subscribe>
      <div role="status" className="text-sm font-medium">{wasSaved && copy.saved}</div>
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="reset" variant="outline" data-testid="settings-changes-reset">{copy.reset}</Button>
        <Button type="submit" data-testid="settings-form-save">{copy.save}</Button>
      </div>
    </form>
  )
}

const meta = { title: 'UI/Form/Workspace Settings', component: WorkspaceSettings } satisfies Meta<typeof WorkspaceSettings>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }

export const SaveAndRestore: Story = {
  tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    const name = canvas.getByTestId('form-workspace-input')
    const time = canvas.getByTestId('form-time-input')
    await userEvent.click(canvas.getByTestId('settings-form-save'))
    await expect(name).toHaveFocus()
    await expect(name).toHaveAttribute('aria-invalid', 'true')
    await fireEvent.input(name, { target: { value: 'Atelier' } })
    await expect(name).not.toHaveAttribute('aria-invalid', 'true')
    await expect(time).toBeDisabled()
    canvas.getByRole('switch').focus()
    await userEvent.keyboard(' ')
    await expect(time).toBeEnabled()
    await userEvent.click(canvas.getByTestId('time-time-clear'))
    await userEvent.click(canvas.getByTestId('settings-form-save'))
    const timePicker = canvas.getByTestId('time-time-open')
    await waitFor(() => expect(timePicker).toHaveFocus())
    await expect(timePicker).toHaveAttribute('aria-invalid', 'true')
    await userEvent.click(canvas.getByRole('switch'))
    await waitFor(() => expect(timePicker).not.toHaveAttribute('aria-invalid', 'true'))
    await userEvent.selectOptions(canvas.getByTestId('form-language-select'), 'ja')
    await userEvent.click(canvas.getByTestId('settings-form-save'))
    await expect(canvas.getByRole('status')).not.toBeEmptyDOMElement()
    await fireEvent.input(name, { target: { value: '' } })
    await userEvent.click(canvas.getByTestId('settings-changes-reset'))
    await expect(name).toHaveValue('Atelier')
    await expect(canvas.getByTestId('form-language-select')).toHaveValue('ja')
  },
}
