import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import contrast from '@iconify-icons/material-symbols/contrast'
import languageIcon from '@iconify-icons/material-symbols/translate'
import tune from '@iconify-icons/material-symbols/tune'
import chart from '@iconify-icons/material-symbols/bar-chart'
import back from '@iconify-icons/material-symbols/arrow-back'
import type { DesignTheme } from '../../../components/design-theme'
import { SettingsPickerRow, SettingsRow, SettingsSection } from '../../../components/settings'
import { Button } from '../../../components/ui/button'
import { Tooltip } from '../../../components/ui/tooltip'
import { LocaleContext, localeNames, useLocale, type Locale } from '../../../locale'
import { settingsCopy } from './copy'
import { initialQuizSettings, QuizSettingsDetail } from './quiz-settings'

type Appearance = NonNullable<ComponentProps<typeof DesignTheme>['appearance']>

export type NivocaSettingsProps = {
  locale?: Locale
  appearance?: Appearance
  statistics?: ReactNode
}

const languages = [
  { value: 'ko', label: localeNames.ko }, { value: 'en', label: localeNames.en }, { value: 'ja', label: localeNames.ja },
] satisfies { value: Locale; label: string }[]

export function NivocaSettings({ locale, appearance, statistics }: NivocaSettingsProps) {
  const inheritedLocale = useLocale()
  const [chosenLanguage, setLanguage] = useState<Locale>()
  const [chosenTheme, setTheme] = useState<Appearance>()
  const language = chosenLanguage ?? locale ?? inheritedLocale
  const theme = chosenTheme ?? appearance
  const text = settingsCopy[language]
  const [page, setPage] = useState<'settings' | 'quiz' | 'statistics'>('settings')
  const [preferences, setPreferences] = useState(initialQuizSettings)
  const opener = useRef<HTMLButtonElement | null>(null)
  const statisticsPanel = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (page === 'statistics') statisticsPanel.current?.focus()
    if (page === 'settings' && opener.current) {
      opener.current.focus()
      opener.current = null
    }
  }, [page])
  const appearances = [
    { value: 'system', label: text.system }, { value: 'light', label: text.light }, { value: 'dark', label: text.dark },
  ] satisfies { value: Appearance; label: string }[]

  return <LocaleContext.Provider value={language}>
    <div lang={language} className={'ds-theme mx-auto w-full rounded-lg border border-border p-4 sm:p-6 ' + (page === 'statistics' ? 'max-w-5xl' : 'max-w-xl')}
      data-appearance={theme}>
      <div hidden={page !== 'settings'}>
        <h1 className="border-b border-border pb-4 text-2xl font-bold tracking-tight">{text.title}</h1>
        <div className="grid gap-7 pt-5">
          <SettingsSection title={text.study}>
            <SettingsRow label={text.quiz} icon={<Icon icon={tune} />}
              data-testid="settings-quiz-open" onClick={event => { opener.current = event.currentTarget; setPage('quiz') }} />
            {statistics && <SettingsRow label={text.stats} icon={<Icon icon={chart} />}
              data-testid="settings-statistics-open" onClick={event => { opener.current = event.currentTarget; setPage('statistics') }} />}
          </SettingsSection>
          <SettingsSection title={text.general}>
            <SettingsPickerRow name="language" label={text.language} icon={<Icon icon={languageIcon} />}
              options={languages} value={language} onValueChange={setLanguage} closeLabel={text.close} />
            <SettingsPickerRow name="theme" label={text.theme} icon={<Icon icon={contrast} />} options={appearances}
              value={theme ?? 'system'} onValueChange={setTheme} closeLabel={text.close} />
          </SettingsSection>
        </div>
      </div>
      {page === 'quiz' && <QuizSettingsDetail locale={language} saved={preferences} onSave={setPreferences} onBack={() => setPage('settings')} />}
      {page === 'statistics' && <section ref={statisticsPanel} aria-label={text.stats} tabIndex={-1}>
        <Tooltip content={text.back}>
          <Button size="icon-touch" variant="ghost" aria-label={text.back}
            data-testid="settings-statistics-back" onClick={() => setPage('settings')}><Icon icon={back} className="rtl:rotate-180" aria-hidden="true" /></Button>
        </Tooltip>
        {statistics}
      </section>}
    </div>
  </LocaleContext.Provider>
}
