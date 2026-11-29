import { useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent } from 'storybook/test'
import { localeNames, useLocale } from '../../locale'
import { Button } from '../ui/button'
import { SegmentedControl, SwitchRow } from './choices'
import { SelectField, TextareaField, TextField, TimeField } from './fields'
import { formCopy } from './story-copy'

function WorkspaceSettings() {
  const locale = useLocale()
  const copy = formCopy[locale]
  const [saved, setSaved] = useState<{ name: string; notes: string; language: string; digest: boolean; time: string; spacing: string }>({
    name: '', notes: '', language: locale, digest: false, time: '09:30', spacing: 'comfortable',
  })
  const [draft, setDraft] = useState(saved)
  const [status, setStatus] = useState<'editing' | 'name-error' | 'time-error' | 'saved'>('editing')
  const nameRef = useRef<HTMLInputElement>(null)
  const timeRef = useRef<HTMLInputElement>(null)

  function edit<Key extends keyof typeof draft>(key: Key, value: typeof draft[Key]) {
    setDraft(current => ({ ...current, [key]: value }))
    if (status === 'saved' ||
        (status === 'name-error' && key === 'name' && typeof value === 'string' && value.trim()) ||
        (status === 'time-error' && (key === 'digest' || (key === 'time' && value)))) {
      setStatus('editing')
    }
  }

  return (
    <form className="mx-auto grid max-w-lg gap-5 rounded-xl border border-border bg-card p-5 sm:p-7" aria-label={copy.title}
      noValidate onSubmit={event => {
        event.preventDefault()
        if (!draft.name.trim()) {
          setStatus('name-error')
          nameRef.current?.focus()
          return
        }
        if (draft.digest && !draft.time) {
          setStatus('time-error')
          timeRef.current?.focus()
          return
        }
        const clean = { ...draft, name: draft.name.trim() }
        setDraft(clean)
        setSaved(clean)
        setStatus('saved')
      }} onReset={event => { event.preventDefault(); setDraft(saved); setStatus('editing') }}>
      <h2 className="text-2xl font-semibold tracking-tight">{copy.title}</h2>
      <TextField ref={nameRef} name="workspace" label={copy.name} description={copy.nameHint} required
        value={draft.name} error={status === 'name-error' ? copy.nameError : undefined} onChange={event => edit('name', event.target.value)} />
      <TextareaField name="notes" label={copy.notes} value={draft.notes} onChange={event => edit('notes', event.target.value)} />
      <SelectField name="language" label={copy.language} value={draft.language} onChange={event => edit('language', event.target.value)}>
        {Object.entries(localeNames).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </SelectField>
      <SegmentedControl name="spacing" label={copy.density} value={draft.spacing}
        onValueChange={value => edit('spacing', value)} options={[
          { value: 'comfortable', label: copy.comfortable }, { value: 'compact', label: copy.compact },
        ]} />
      <SwitchRow name="digest" label={copy.digest} description={copy.digestHint} checked={draft.digest}
        onChange={event => edit('digest', event.target.checked)} />
      <TimeField ref={timeRef} error={status === 'time-error' ? copy.timeError : undefined} name="time" label={copy.time} disabled={!draft.digest} value={draft.time} required={draft.digest}
        onChange={event => edit('time', event.target.value)} />
      <div role="status" className="text-sm font-medium">{status === 'saved' && copy.saved}</div>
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
    await userEvent.selectOptions(canvas.getByTestId('form-language-select'), 'ja')
    await userEvent.click(canvas.getByTestId('settings-form-save'))
    await expect(canvas.getByRole('status')).not.toBeEmptyDOMElement()
    await fireEvent.input(name, { target: { value: '' } })
    await userEvent.click(canvas.getByTestId('settings-changes-reset'))
    await expect(name).toHaveValue('Atelier')
    await expect(canvas.getByTestId('form-language-select')).toHaveValue('ja')
  },
}
