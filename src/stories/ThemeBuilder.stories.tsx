import { useId, useRef, useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import contentCopy from '@iconify-icons/material-symbols/content-copy-outline'
import restart from '@iconify-icons/material-symbols/restart-alt'
import { DesignTheme, type DesignBrand } from '../components/design-theme'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { useLocale } from '../locale'

const copy = {
  ko: { title: '테마 빌더', primary: '기본색', secondary: '보조색', radius: '모서리 반경', reset: '초기화', code: '테마 코드', copy: '코드 복사', copied: '복사했습니다.', selectCode: '코드를 선택했습니다. 복사 단축키로 복사하세요.', preview: '미리보기', appearance: '화면 모드', catalog: 'Storybook 설정', light: '라이트', dark: '다크', card: '단어장 편집', name: '단어장 이름', sample: '산책에서 만난 단어', cancel: '취소', save: '저장', saved: '저장됨', draft: '편집 중', invalid: '6자리 HEX 색상을 입력하세요.' },
  en: { title: 'Theme builder', primary: 'Primary', secondary: 'Secondary', radius: 'Corner radius', reset: 'Reset', code: 'Theme code', copy: 'Copy code', copied: 'Copied.', selectCode: 'Code selected. Use your copy shortcut.', preview: 'Preview', appearance: 'Appearance', catalog: 'Storybook setting', light: 'Light', dark: 'Dark', card: 'Edit vocabulary book', name: 'Book name', sample: 'Words from a walk', cancel: 'Cancel', save: 'Save', saved: 'Saved', draft: 'Editing', invalid: 'Enter a six-digit HEX color.' },
  ja: { title: 'テーマビルダー', primary: '基本色', secondary: '補助色', radius: '角丸', reset: 'リセット', code: 'テーマコード', copy: 'コードをコピー', copied: 'コピーしました。', selectCode: 'コードを選択しました。ショートカットでコピーしてください。', preview: 'プレビュー', appearance: '表示モード', catalog: 'Storybook の設定', light: 'ライト', dark: 'ダーク', card: '単語帳を編集', name: '単語帳の名前', sample: '散歩で見つけた言葉', cancel: 'キャンセル', save: '保存', saved: '保存済み', draft: '編集中', invalid: '6桁の HEX カラーを入力してください。' },
}

const defaults = { primary: '#3d5a80', secondary: '#dce6f2', radius: 8 }
type ColorRole = 'primary' | 'secondary'
type Appearance = NonNullable<ComponentProps<typeof DesignTheme>['appearance']>

function normalizeHex(text: string) {
  const hex = text.trim().replace(/^#/, '')
  return /^[a-f\d]{6}$/i.test(hex) ? '#' + hex.toLowerCase() : null
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map(start => {
    const srgb = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function foreground(luminance: number) {
  return (luminance + 0.05) / 0.05 > 1.05 / (luminance + 0.05) ? '#000000' : '#ffffff'
}

function ColorField({ name, label, value, onChange }: {
  name: ColorRole; label: string; value: string; onChange: (color: string) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const invalid = draft !== null && !normalizeHex(draft)
  const error = copy[useLocale()].invalid
  const id = useId()
  return <div className="grid gap-2">
    <label htmlFor={id} className="text-sm font-medium">{label}</label>
    <div className="flex items-center gap-2">
      <input type="color" value={value} aria-label={label} data-testid={'builder-' + name + '-pick'}
        className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-input bg-card p-1"
        onChange={event => { setDraft(null); onChange(event.currentTarget.value) }} />
      <Input id={id} value={draft ?? value} data-testid={'builder-' + name + '-input'} autoComplete="off" spellCheck={false}
        aria-invalid={invalid || undefined} aria-describedby={invalid ? id + '-error' : undefined} className="font-mono"
        onChange={event => {
          const text = event.currentTarget.value
          setDraft(text)
          const color = normalizeHex(text)
          if (color) onChange(color)
        }} onBlur={() => { if (!invalid) setDraft(null) }} />
    </div>
    {invalid && <p id={id + '-error'} className="text-sm text-destructive">{error}</p>}
  </div>
}

function PreviewCard() {
  const text = copy[useLocale()]
  const [savedName, setSavedName] = useState(text.sample)
  const [name, setName] = useState(text.sample)
  const [saved, setSaved] = useState(false)
  return <Card className="w-full max-w-md" data-testid="builder-card-preview">
    <CardHeader className="items-center"><CardTitle>{text.card}</CardTitle>
      <CardAction><Badge aria-live="polite">{saved ? text.saved : text.draft}</Badge></CardAction>
    </CardHeader>
    <CardContent>
      <form className="grid gap-5" onSubmit={event => { event.preventDefault(); setSavedName(name); setSaved(true) }}>
        <label className="grid gap-2 text-sm font-medium">{text.name}
          <Input required value={name} data-testid="builder-name-input" onChange={event => { setName(event.currentTarget.value); setSaved(false) }} />
        </label>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" data-testid="builder-preview-cancel" onClick={() => { setName(savedName); setSaved(true) }}>{text.cancel}</Button>
          <Button type="submit" data-testid="builder-preview-save">{text.save}</Button>
        </div>
      </form>
    </CardContent>
  </Card>
}

function ThemeBuilder({ catalogAppearance }: { catalogAppearance: Appearance }) {
  const locale = useLocale()
  const text = copy[locale]
  const [settings, setSettings] = useState(defaults)
  const [appearance, setAppearance] = useState<'catalog' | 'light' | 'dark'>('catalog')
  const [resetCount, setResetCount] = useState(0)
  const [copyStatus, setCopyStatus] = useState<'copied' | 'selectCode' | null>(null)
  const details = useRef<HTMLDetailsElement>(null)
  const codeField = useRef<HTMLTextAreaElement>(null)
  const primaryLight = luminance(settings.primary)
  const secondaryLight = luminance(settings.secondary)
  const brand: DesignBrand = {
    primary: settings.primary, onPrimary: foreground(primaryLight),
    secondary: { background: settings.secondary, foreground: foreground(secondaryLight) },
    accent: {
      light: primaryLight <= 0.18 ? settings.primary : 'color-mix(in srgb, ' + settings.primary + ' 40%, black)',
      dark: primaryLight >= 0.30 ? settings.primary : 'color-mix(in srgb, ' + settings.primary + ' 45%, white)',
    },
  }
  const previewAppearance = appearance === 'catalog' ? catalogAppearance : appearance
  const themeCode = [
    "import type { PropsWithChildren } from 'react'",
    "import { DesignTheme } from '@junjak-personal/design-system'",
    "import '@junjak-personal/design-system/styles.css'",
    '',
    'const brand = ' + JSON.stringify(brand, null, 2),
    '',
    'export function AppTheme({ children }: PropsWithChildren) {',
    '  return <DesignTheme brand={brand} radius={' + settings.radius + '} appearance="' + previewAppearance + '">{children}</DesignTheme>',
    '}',
  ].join('\n')
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(themeCode)
      setCopyStatus('copied')
    } catch {
      if (details.current) details.current.open = true
      codeField.current?.focus()
      codeField.current?.select()
      setCopyStatus('selectCode')
    }
  }
  function reset() {
    setSettings(defaults)
    setAppearance('catalog')
    setCopyStatus(null)
    setResetCount(count => count + 1)
  }
  return <main className="mx-auto grid max-w-6xl gap-5 px-2 py-5 sm:p-8">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-bold tracking-tight">{text.title}</h1>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" data-testid="builder-theme-reset" onClick={reset}><Icon icon={restart} />{text.reset}</Button>
        <Button size="sm" data-testid="builder-code-copy" onClick={copyCode}><Icon icon={contentCopy} />{text.copy}</Button>
      </div>
    </header>
    <div className="grid overflow-hidden rounded-xl border bg-card md:grid-cols-[16rem_minmax(0,1fr)]">
      <div className="grid content-start gap-5 border-b p-5 md:border-e md:border-b-0">
        {(['primary', 'secondary'] as const).map(role =>
          <ColorField key={role + resetCount} name={role} label={text[role]} value={settings[role]} onChange={color => {
            setCopyStatus(null)
            setSettings(previous => ({ ...previous, [role]: color }))
          }} />)}
        <label className="grid gap-3 text-sm font-medium">
          <span className="flex justify-between gap-2"><span>{text.radius}</span><span className="font-mono text-muted-foreground">{settings.radius}px</span></span>
          <input data-testid="builder-radius-change" type="range" min={0} max={24} value={settings.radius} aria-label={text.radius}
            aria-valuetext={settings.radius + 'px'} className="min-h-6 w-full cursor-pointer accent-primary" onChange={event => {
              const radius = event.currentTarget.valueAsNumber
              setCopyStatus(null)
              setSettings(previous => ({ ...previous, radius }))
            }} />
        </label>
      </div>
      <div className="grid min-w-0 grid-rows-[auto_1fr]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3">
          <h2 className="font-semibold">{text.preview}</h2>
          <select data-testid="builder-appearance-select" aria-label={text.appearance}
            className="rounded-md border border-input bg-card px-2 py-1 text-sm" value={appearance}
            onChange={event => { const next = event.currentTarget.value; setAppearance(next === 'light' || next === 'dark' ? next : 'catalog'); setCopyStatus(null) }}>
            <option value="catalog">{text.catalog}</option><option value="light">{text.light}</option><option value="dark">{text.dark}</option>
          </select>
        </div>
        <DesignTheme appearance={previewAppearance} brand={brand} radius={settings.radius}
          className="grid min-w-0 place-items-center p-4 sm:min-h-80 sm:p-8" data-testid="builder-theme-preview">
          <PreviewCard key={locale} />
        </DesignTheme>
      </div>
    </div>
    <div>
      <details ref={details} className="rounded-lg border bg-card">
        <summary className="cursor-pointer rounded-lg px-4 py-3 text-sm font-medium" data-testid="builder-code-toggle">{text.code}</summary>
        <textarea ref={codeField} aria-label={text.code} readOnly value={themeCode} rows={12} data-testid="builder-code-read"
          className="block min-h-24 w-full resize-y border-t bg-card p-4 font-mono text-xs" />
      </details>
      <p role="status" className="mt-2 text-sm text-muted-foreground">{copyStatus ? text[copyStatus] : ''}</p>
    </div>
  </main>
}

const meta = { title: 'Guidelines/Theme Builder', parameters: { layout: 'fullscreen', controls: { disable: true } } } satisfies Meta
export default meta
export const Default: StoryObj = {
  render: (_, { globals }) => <ThemeBuilder catalogAppearance={globals.theme === 'light' || globals.theme === 'dark' ? globals.theme : 'system'} />,
}
