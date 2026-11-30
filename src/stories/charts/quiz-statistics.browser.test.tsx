import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { userEvent, waitFor, within } from 'storybook/test'
import { getInstanceByDom } from 'echarts/core'
import preview from '../../../.storybook/preview'
import * as stories from './quiz-statistics.stories'

const annotations = setProjectAnnotations([preview])
const { Default } = composeStories(stories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('the ECharts plot and accessible values follow the selected reporting period', async () => {
  await Default.run()
  const canvas = within(document.body)
  const plot = canvas.getByTestId('chart-activity-plot')
  for (const kind of ['activity', 'accuracy', 'distribution']) {
    expect(canvas.getByTestId('chart-' + kind + '-plot').querySelector('svg path')).not.toBeNull()
  }
  await userEvent.click(canvas.getByTestId('chart-period-select-7'))
  await userEvent.click(canvas.getByTestId('chart-activity-table'))
  const table = canvas.getByRole('table', { name: '날짜별 학습량' })
  expect(within(table).getAllByRole('row')).toHaveLength(8)
  expect(within(table).getByText('11/24')).toBeTruthy()
  await waitFor(() => {
    const series = getInstanceByDom(plot)?.getOption().series
    expect(series).toMatchObject([{ type: 'bar', data: [3, 5, 7, 4, 6, 8, 5] }, { type: 'bar', data: [21, 34, 36, 28, 33, 39, 35] }])
  })
})
