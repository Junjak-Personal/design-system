import { useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import arrowBack from '@iconify-icons/material-symbols/arrow-back'
import { SwitchRow, TimeField } from '../../../components/forms'
import { ActionBar } from '../../../components/layout/app-shell'
import { AdaptiveDialog } from '../../../components/layout/adaptive-dialog'
import { SettingsPickerRow, SettingsSection, SettingsValueRow } from '../../../components/settings'
import { Button } from '../../../components/ui/button'
import { Tooltip } from '../../../components/ui/tooltip'
import type { Locale } from '../../../locale'
import { settingsCopy } from './copy'

import { dayOptions, exampleOptions, type QuizPreferences } from './preferences'
export { initialQuizSettings } from './preferences'

export function QuizSettingsDetail({ locale, saved, onSave, onBack }: {
  locale: Locale
  saved: QuizPreferences
  onSave: (changes: QuizPreferences) => void
  onBack: () => void
}) {
  const text = settingsCopy[locale]
  const [draft, setDraft] = useState(saved)
  const [savedNotice, setSavedNotice] = useState(false)
  const [confirmExit, setConfirmExit] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => { title.current?.focus() }, [])
  const dirty = draft.start !== saved.start || draft.daily !== saved.daily || draft.reserve !== saved.reserve ||
    draft.example !== saved.example || draft.level !== saved.level || draft.notify !== saved.notify || draft.follow !== saved.follow
  const exampleCount = Math.round(draft.daily * draft.example / 100)
  const reserveOptions = [0, 10, 20, 30, 40, 50].map(value => ({ value, label: value === 0 ? text.auto : value + '%' }))
  const levelOptions = [0, 5, 4, 3, 2, 1].map(value => ({ value, label: value === 0 ? text.all : 'N' + value }))
  const followOptions = [0, 2, 3, 6, 12].map(value => ({ value, label: value === 0 ? text.off : text.after(value) }))

  function edit(changes: Partial<QuizPreferences>) {
    setDraft(current => ({ ...current, ...changes }))
    setSavedNotice(false)
  }

  return <>
    <header className="flex items-center gap-3 border-b border-border pb-4">
      <Tooltip content={text.back}>
        <Button size="icon-touch" variant="ghost" aria-label={text.back} data-testid="settings-quiz-back"
          onClick={() => dirty ? setConfirmExit(true) : onBack()}>
          <Icon icon={arrowBack} className="rtl:rotate-180" aria-hidden="true" />
        </Button>
      </Tooltip>
      <h1 ref={title} tabIndex={-1} className="text-2xl font-bold tracking-tight">{text.quiz}</h1>
    </header>
    <form className="grid gap-6 pt-5" onSubmit={event => {
      event.preventDefault()
      if (dirty) { onSave(draft); setSavedNotice(true) }
    }}>
      <SettingsSection title={text.volume}>
        <div className="p-3"><TimeField name="study-start" label={text.start} value={draft.start} required
          onChange={event => edit({ start: event.currentTarget.value })} /></div>
        <SettingsPickerRow name="daily" label={text.daily} value={draft.daily} options={dayOptions}
          onValueChange={daily => edit({ daily })} closeLabel={text.close} />
        <SettingsPickerRow name="reserve" label={text.reserve} value={draft.reserve} options={reserveOptions}
          onValueChange={reserve => edit({ reserve })} closeLabel={text.close} />
      </SettingsSection>
      <SettingsSection title={text.mix}>
        <SettingsValueRow label={text.word} value={(100 - draft.example) + '% · ' + text.count(draft.daily - exampleCount)} />
        <SettingsPickerRow name="example" label={text.example} value={draft.example} options={exampleOptions}
          displayValue={draft.example + '% · ' + text.count(exampleCount)}
          onValueChange={example => edit({ example })} closeLabel={text.close} />
      </SettingsSection>
      <SettingsSection title={text.scope}>
        <SettingsPickerRow name="level" label={text.level} value={draft.level} options={levelOptions}
          onValueChange={level => edit({ level })} closeLabel={text.close} />
      </SettingsSection>
      <SettingsSection title={text.reminders}>
        <SwitchRow name="study-reminder" label={text.notify} checked={draft.notify}
          onChange={event => edit({ notify: event.currentTarget.checked })} />
        <SettingsPickerRow name="follow" description={text.followHelp} label={text.follow} value={draft.follow} options={followOptions}
          onValueChange={follow => edit({ follow })} closeLabel={text.close} />
      </SettingsSection>
      <ActionBar position="sticky"
        secondary={<span role="status" className="self-center text-sm text-muted-foreground empty:sr-only">{savedNotice && text.saved}</span>}
        primary={<Button type="submit" disabled={!dirty || !draft.start} data-testid="settings-quiz-save">{text.save}</Button>} />
    </form>
    <AdaptiveDialog open={confirmExit} onOpenChange={setConfirmExit} variant="dialog" title={text.unsaved} closeLabel={text.close} footer={<>
        <Button variant="destructive" data-testid="settings-changes-discard" onClick={onBack}>{text.discard}</Button>
        <Button data-testid="settings-changes-keep" onClick={() => setConfirmExit(false)}>{text.stay}</Button>
      </>}>
      <p className="text-sm text-muted-foreground">{text.confirm}</p>
    </AdaptiveDialog>
  </>
}
