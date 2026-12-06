import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { FileField } from './fields'

const copy = {
  ko: { label: '단어장 파일', hint: '1MB 이하의 CSV 파일을 선택하세요.', invalid: '확장자가 .csv인 1MB 이하 파일을 선택하세요.', clear: '선택 지우기' },
  en: { label: 'Vocabulary file', hint: 'Choose a CSV file up to 1 MB.', invalid: 'Choose a file ending in .csv, up to 1 MB.', clear: 'Clear selection' },
  ja: { label: '単語帳ファイル', hint: '1MB以下のCSVファイルを選択してください。', invalid: '拡張子が.csvで1MB以下のファイルを選択してください。', clear: '選択を解除' },
}

function Preview() {
  const text = copy[useLocale()]
  const [file, setFile] = useState<File | null>(null)
  const invalid = file && (!file.name.toLowerCase().endsWith('.csv') || file.size > 1_000_000)
  return <form className="grid max-w-md gap-3" onReset={() => setFile(null)} onSubmit={event => event.preventDefault()}>
    <FileField name="vocabulary" label={text.label} accept=".csv,text/csv" description={text.hint}
      error={invalid ? text.invalid : undefined} onChange={event => setFile(event.currentTarget.files?.item(0) ?? null)} />
    <Button className="justify-self-end" type="reset" variant="outline" disabled={!file} data-testid="file-selection-clear">{text.clear}</Button>
  </form>
}
const meta = { title: 'UI/Form/File Field', component: FileField, tags: ['autodocs'] } satisfies Meta<typeof FileField>
export default meta
export const Vocabulary: StoryObj = { render: () => <Preview /> }
