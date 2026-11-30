import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { SettingsPickerRow, SettingsSection, SettingsValueRow } from './settings'

function SettingsRowsExample() {
  const locale = useLocale()
  const labels = {
    ko: { title: '화면', label: '글자 크기', standard: '기본', large: '크게', zoom: '배율', close: '닫기' },
    en: { title: 'Display', label: 'Text size', standard: 'Default', large: 'Large', zoom: 'Scale', close: 'Close' },
    ja: { title: '表示', label: '文字サイズ', standard: '標準', large: '大', zoom: '表示倍率', close: '閉じる' },
  }[locale]
  const [size, setSize] = useState(100)
  return <div className="mx-auto max-w-md"><SettingsSection title={labels.title}>
    <SettingsPickerRow name="text-size" label={labels.label} value={size} onValueChange={setSize}
      options={[{ value: 100, label: labels.standard }, { value: 125, label: labels.large }]} closeLabel={labels.close} />
    <SettingsValueRow label={labels.zoom} value={size + '%'} />
  </SettingsSection></div>
}

const meta = { title: 'UI/Settings/Settings Rows', component: SettingsRowsExample } satisfies Meta<typeof SettingsRowsExample>
export default meta
export const Default: StoryObj<typeof meta> = {}
