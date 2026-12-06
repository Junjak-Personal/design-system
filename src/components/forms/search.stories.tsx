import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent } from 'storybook/test'
import { useLocale } from '../../locale'
import { SearchField } from './search-field'
import { formCopy } from './story-copy'

const cities = [
  { ko: '서울', en: 'Seoul', ja: 'ソウル' },
  { ko: '도쿄', en: 'Tokyo', ja: '東京' },
  { ko: '런던', en: 'London', ja: 'ロンドン' },
]
function SearchExample() {
  const locale = useLocale()
  const copy = formCopy[locale]
  const [searchInput, setSearchInput] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const matches = cities.filter(city => Object.values(city).some(name => name.toLowerCase().includes(appliedQuery.toLowerCase())))
  return (
    <div className="mx-auto grid max-w-lg gap-4 rounded-xl border bg-card p-5">
      <SearchField name="city" label={copy.search} submitLabel={copy.submit} clearLabel={copy.clear}
        searchInput={searchInput} appliedQuery={appliedQuery} onSearchInputChange={setSearchInput} onSearch={setAppliedQuery} />
      {matches.length > 0 ? <ul className="divide-y divide-border">{matches.map(city =>
        <li key={city.en} className="py-2 text-sm">{city[locale]}</li>,
      )}</ul> : <p role="status" className="text-sm text-muted-foreground">{copy.noMatch}</p>}
    </div>
  )
}

const meta = { title: 'UI/Form/Search Field', component: SearchExample, tags: ['autodocs'] } satisfies Meta<typeof SearchExample>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const CommitAndClear: Story = {
  tags: ['verification'],
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByTestId('search-city-input')
    await userEvent.click(input)
    await fireEvent.input(input, { target: { value: 'Tokyo' } })
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1)
    await fireEvent.input(input, { target: { value: 'Atlantis' } })
    await userEvent.click(canvas.getByTestId('search-city-submit'))
    await expect(canvas.queryAllByRole('listitem')).toHaveLength(0)
    await userEvent.click(canvas.getByTestId('search-city-reset'))
    await expect(input).toHaveValue('')
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3)
  },
}
