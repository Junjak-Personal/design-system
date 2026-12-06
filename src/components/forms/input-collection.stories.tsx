import { useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from 'react'
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { z } from 'zod'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { ChoiceField, ColorField, FileField, MultiSelectField, PasswordField, PeriodField, SelectField, Slider, TextareaField, TextField, TimeField } from './index'

const labels = {
  ko: { days: '복습 요일', edit: '요일 선택', none: '선택 가능한 요일이 없습니다.', contact: '연락처', schedule: '복습 일정', options: '단어장 설정', name: '표시 이름', email: '이메일', tel: '전화번호', url: '웹사이트', handle: '사용자 이름', password: '비밀번호', reveal: '비밀번호 표시', bio: '소개', month: '시작 월', week: '복습 주차', appointment: '첫 복습 날짜와 시간', time: '알림 시간', color: '표지 색상', file: '첨부 파일', language: '학습 언어', size: '단어 수', units: '개', notifications: '알림 받기', visibility: '공개 범위', private: '나만 보기', shared: '함께 보기', save: '저장', reset: '초기화', saved: '제출한 값', native: 'HTML 기본 폼', search: '검색', date: '날짜', quantity: '수량', choice: '선택', note: '메모' },
  en: { days: 'Review days', edit: 'Choose days', none: 'No available days.', contact: 'Contact details', schedule: 'Review schedule', options: 'Wordbook settings', name: 'Display name', email: 'Email', tel: 'Phone', url: 'Website', handle: 'Username', password: 'Password', reveal: 'Show password', bio: 'Bio', month: 'Starting month', week: 'Review week', appointment: 'First review date and time', time: 'Reminder time', color: 'Cover color', file: 'Attachments', language: 'Study language', size: 'Word count', units: ' words', notifications: 'Enable reminders', visibility: 'Visibility', private: 'Private', shared: 'Shared', save: 'Save', reset: 'Reset', saved: 'Submitted values', native: 'Native HTML form', search: 'Search', date: 'Date', quantity: 'Quantity', choice: 'Selection', note: 'Notes' },
  ja: { days: '復習する曜日', edit: '曜日を選択', none: '選択可能な曜日がありません。', contact: '連絡先', schedule: '復習日程', options: '単語帳の設定', name: '表示名', email: 'メールアドレス', tel: '電話番号', url: 'ウェブサイト', handle: 'ユーザー名', password: 'パスワード', reveal: 'パスワードを表示', bio: '自己紹介', month: '開始月', week: '復習する週', appointment: '最初の復習日時', time: '通知時刻', color: '表紙の色', file: '添付ファイル', language: '学習言語', size: '単語数', units: '語', notifications: '通知を受け取る', visibility: '公開範囲', private: '自分のみ', shared: '共有', save: '保存', reset: 'リセット', saved: '送信した値', native: 'HTML 標準フォーム', search: '検索', date: '日付', quantity: '数量', choice: '選択', note: 'メモ' },
}
const contactErrors = {
  ko: { name: '표시 이름을 입력하세요.', email: '올바른 이메일 주소를 입력하세요.', website: '올바른 웹사이트 주소를 입력하세요.' },
  en: { name: 'Enter a display name.', email: 'Enter a valid email address.', website: 'Enter a valid website URL.' },
  ja: { name: '表示名を入力してください。', email: '有効なメールアドレスを入力してください。', website: '有効なウェブサイトの URL を入力してください。' },
}

function FormLayout({ title, children, saved, ...props }: Pick<ComponentProps<'form'>, 'onReset' | 'onChange' | 'onSubmit' | 'noValidate' | 'ref'> &
  { title: string; children: ReactNode; saved: string | null }) {
  const t = labels[useLocale()]
  return <form {...props} className="mx-auto grid w-full max-w-2xl min-w-0 gap-5 rounded-xl border bg-card p-5 sm:p-7">
    <h1 className="border-b pb-4 text-2xl font-bold tracking-tight">{title}</h1>{children}
    <div className="flex justify-end gap-2 border-t pt-4"><Button type="reset" variant="outline" data-testid="collection-form-reset">{t.reset}</Button>
      <Button type="submit" data-testid="collection-form-save">{t.save}</Button></div>
    {saved !== null && <div role="status" className="rounded-md bg-muted p-3 text-sm"><strong>{t.saved}</strong>
      <pre data-testid="collection-values-read" className="mt-1 whitespace-pre-wrap break-all">{saved}</pre></div>}
  </form>
}

function ExampleForm({ title, children, onReset }: { title: string; children: ReactNode; onReset?: () => void }) {
  const [saved, setSaved] = useState<string | null>(null)
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const entries = Array.from(new FormData(event.currentTarget), ([key, value]) => [key, value instanceof File ? value.name : value])
    setSaved(entries.filter(([key, value]) => key !== 'password' && value).map(([key, value]) => key + ' = ' + value).join('\n'))
  }
  return <FormLayout title={title} saved={saved} onSubmit={save} onChange={() => setSaved(null)}
    onReset={() => { setSaved(null); onReset?.() }}>{children}</FormLayout>
}

function Contact() {
  const locale = useLocale()
  const t = labels[locale]
  const errors = contactErrors[locale]
  const [saved, setSaved] = useState<string | null>(null)
  const element = useRef<HTMLFormElement>(null)
  const schema = z.object({
    name: z.string().trim().min(1, errors.name),
    handle: z.string(), email: z.email(errors.email), phone: z.string(),
    website: z.union([z.literal(''), z.url(errors.website)], { error: errors.website }),
    password: z.string(), bio: z.string(),
  })
  const form = useForm({
    defaultValues: { name: '', handle: '', email: '', phone: '', website: '', password: '', bio: '' } satisfies z.input<typeof schema>,
    validationLogic: revalidateLogic(), validators: { onDynamic: schema },
    onSubmitInvalid: ({ formApi }) => {
      const name = fields.find(field => formApi.getFieldMeta(field.name)?.errors.length)?.name
      const input = name && element.current?.elements.namedItem(name)
      if (input instanceof HTMLInputElement) input.focus()
    },
    onSubmit: ({ value }) => {
      const { name, handle, email, phone, website, bio } = schema.parse(value)
      setSaved(Object.entries({ name, handle, email, phone, website, bio }).filter(([, v]) => v).map(([k, v]) => k + ' = ' + v).join('\n'))
    },
  })
  const fields = [
    { name: 'name', label: t.name, autoComplete: 'name', required: true },
    { name: 'handle', label: t.handle, autoComplete: 'username', leadingText: '@', spellCheck: false },
    { name: 'email', label: t.email, type: 'email', autoComplete: 'email', placeholder: 'name@example.com', required: true },
    { name: 'phone', label: t.tel, type: 'tel', autoComplete: 'tel' },
    { name: 'website', label: t.url, type: 'url', autoComplete: 'url', placeholder: 'https://example.com' },
  ] as const
  return <FormLayout title={t.contact} saved={saved} noValidate ref={element}
    onSubmit={event => { event.preventDefault(); void form.handleSubmit() }}
    onChange={() => setSaved(null)} onReset={event => { event.preventDefault(); form.reset(); setSaved(null) }}>
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map(props => <form.Field key={props.name} name={props.name}>{field =>
        <div className={props.name === 'website' ? 'sm:col-span-2' : undefined}>
          <TextField {...props} value={field.state.value} error={field.state.meta.errors[0]?.message}
            onBlur={field.handleBlur} onChange={e => field.handleChange(e.currentTarget.value)} />
        </div>}
      </form.Field>)}
    </div>
    <form.Field name="password">{field => <PasswordField name={field.name} label={t.password} toggleLabel={t.reveal}
      autoComplete="new-password" value={field.state.value} onBlur={field.handleBlur} onChange={e => field.handleChange(e.currentTarget.value)} />}</form.Field>
    <form.Field name="bio">{field => <TextareaField name={field.name} label={t.bio} rows={3}
      value={field.state.value} onBlur={field.handleBlur} onChange={e => field.handleChange(e.currentTarget.value)} />}</form.Field>
  </FormLayout>
}
const initialSchedule = { month: '2026-12', week: '2026-W53', appointment: '2026-12-31T09:30' }
function Schedule() {
  const t = labels[useLocale()]
  const [values, setValues] = useState(initialSchedule)
  return <ExampleForm title={t.schedule} onReset={() => setValues(initialSchedule)}>
    <div className="grid gap-4 sm:grid-cols-2">
      {(['month', 'week'] as const).map(type => <PeriodField key={type} type={type} name={type} label={t[type]} value={values[type]}
        onValueChange={value => setValues(previous => ({ ...previous, [type]: value }))} />)}
    </div>
    <PeriodField type="datetime-local" name="appointment" label={t.appointment} required value={values.appointment}
      onValueChange={appointment => setValues(previous => ({ ...previous, appointment }))} />
    <TimeField name="reminder" label={t.time} defaultValue="09:30" min="08:00" max="20:00" step={900} />
  </ExampleForm>
}
function Preferences() {
  const locale = useLocale()
  const t = labels[locale]
  const [color, setColor] = useState('#3d5a80')
  const [goal, setGoal] = useState(20)
  const [days, setDays] = useState(['1', '3'])
  const format = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' })
  const weekdays = Array.from({ length: 7 }, (_, i) => ({ value: String(i + 1), label: format.format(Date.UTC(2026, 0, 5 + i)) }))
  return <ExampleForm title={t.options} onReset={() => { setColor('#3d5a80'); setGoal(20); setDays(['1', '3']) }}>
    <ColorField name="cover" label={t.color} value={color} onValueChange={setColor} swatches={['#3d5a80', '#507766', '#ac695d', '#887094']} />
    <SelectField name="language" label={t.language}><option value="ja">日本語</option><option value="ko">한국어</option><option value="en">English</option></SelectField>
    <Slider name="goal" label={t.size} min={5} max={50} step={5} value={goal} valueText={goal + t.units} onValueChange={setGoal} />
    <fieldset className="grid gap-2 sm:grid-cols-2"><legend className="mb-2 text-sm font-medium">{t.visibility}</legend>
      <ChoiceField type="radio" name="visibility" value="private" defaultChecked label={t.private} />
      <ChoiceField type="radio" name="visibility" value="shared" label={t.shared} />
    </fieldset>
    <MultiSelectField name="days" label={t.days} editLabel={t.edit} emptyLabel={t.none} value={days} onValueChange={setDays} options={weekdays} />
    <ChoiceField name="notify" label={t.notifications} />
    <FileField name="attachment" label={t.file} multiple />
  </ExampleForm>
}
function NativeForm() {
  const t = labels[useLocale()]
  return <ExampleForm title={t.native}>
    <div className="grid gap-4 sm:grid-cols-2">{([
      ['search', t.search], ['date', t.date], ['number', t.quantity], ['email', t.email],
    ] as const).map(([type, label]) => <label key={type} className="grid gap-2 text-sm font-medium">{label}
      <input type={type} name={type} data-testid={'native-' + type + '-edit'} /></label>)}</div>
    <label className="grid gap-2 text-sm font-medium">{t.language}<select name="language" data-testid="native-language-select">
      <option value="ko">한국어</option><option value="en">English</option><option value="ja">日本語</option></select></label>
    <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="notify" data-testid="native-notify-toggle" />{t.notifications}</label>
    <label className="grid gap-2 text-sm font-medium">{t.note}<textarea name="note" data-testid="native-note-edit" /></label>
  </ExampleForm>
}

const meta = { title: 'UI/Form/Input Collection', parameters: { controls: { disable: true } } } satisfies Meta
export default meta
export const ContactDetails: StoryObj = { render: () => <Contact /> }
export const ReviewSchedule: StoryObj = { render: () => <Schedule /> }
export const WordbookPreferences: StoryObj = { render: () => <Preferences /> }
export const NativeControls: StoryObj = { render: () => <NativeForm /> }
