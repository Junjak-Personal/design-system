import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon } from '@iconify/react'
import textFields from '@iconify-icons/material-symbols/text-fields'
import { useLocale } from '../../locale'
import { ActionBar } from '../layout/app-shell'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { SettingsPickerRow, SettingsSection, SettingsValueRow } from './settings'

const copy = {
  ko: { title: '읽기 설정', heading: '본문 표시', note: '단어장과 예문에 적용됩니다.', label: '글자 크기', standard: '기본', large: '크게', zoom: '표시 배율', close: '닫기', preview: '미리보기', sample: '비가 그치고, 산책길에 햇살이 들었다.', dirty: '변경됨', cancel: '되돌리기', save: '저장', saved: '읽기 설정을 저장했어요.' },
  en: { title: 'Reading settings', heading: 'Text display', note: 'Applies to word lists and example sentences.', label: 'Text size', standard: 'Default', large: 'Large', zoom: 'Display scale', close: 'Close', preview: 'Preview', sample: 'After the rain, sunlight fell across the path.', dirty: 'Edited', cancel: 'Revert', save: 'Save', saved: 'Reading settings saved.' },
  ja: { title: '読書設定', heading: '本文の表示', note: '単語帳と例文に適用されます。', label: '文字サイズ', standard: '標準', large: '大', zoom: '表示倍率', close: '閉じる', preview: 'プレビュー', sample: '雨が上がり、散歩道に日が差した。', dirty: '変更あり', cancel: '元に戻す', save: '保存', saved: '読書設定を保存しました。' },
}

function SettingsRowsExample() {
  const text = copy[useLocale()]
  const [size, setSize] = useState(100)
  const [saved, setSaved] = useState(size)
  const [notice, setNotice] = useState(false)
  const dirty = size !== saved
  return <article className="mx-auto max-w-lg rounded-xl border bg-card text-card-foreground">
    <div className="grid gap-6 p-4 sm:p-6">
      <h1 className="text-2xl font-semibold tracking-tight">{text.title}</h1>
      <figure className="grid gap-3 rounded-lg bg-secondary p-4">
        <figcaption className="text-xs font-medium text-muted-foreground">{text.preview}</figcaption>
        <p className={size === 100 ? 'text-base leading-relaxed' : 'text-xl leading-relaxed'}>{text.sample}</p>
      </figure>
      <SettingsSection title={text.heading} description={text.note} action={dirty && <Badge tone="info">{text.dirty}</Badge>}>
        <SettingsPickerRow name="text-size" label={text.label} icon={<Icon icon={textFields} />} value={size}
          onValueChange={next => { setSize(next); setNotice(false) }}
          options={[{ value: 100, label: text.standard }, { value: 125, label: text.large }]} closeLabel={text.close} />
        <SettingsValueRow label={text.zoom} value={size + '%'} />
      </SettingsSection>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">{notice && text.saved}</p>
    </div>
    <ActionBar position="sticky"
      secondary={<Button variant="outline" disabled={!dirty} data-testid="reading-settings-revert" onClick={() => setSize(saved)}>{text.cancel}</Button>}
      primary={<Button disabled={!dirty} data-testid="reading-settings-save" onClick={() => { setSaved(size); setNotice(true) }}>{text.save}</Button>} />
  </article>
}

const meta = { title: 'UI/Settings/Settings Rows', component: SettingsRowsExample } satisfies Meta<typeof SettingsRowsExample>
export default meta
export const Default: StoryObj<typeof meta> = {}
