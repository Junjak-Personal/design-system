import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { userEvent, waitFor, within } from 'storybook/test'
import { getInstanceByDom } from 'echarts'
import preview from '../../../.storybook/preview'
import * as stories from './atlas.stories'
import { chartNames } from './chart-names'

const annotations = setProjectAnnotations([preview])
const gallery = composeStories(stories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('all Atlas visualization entries render real chart series and a populated data table or a KPI', async () => {
  await gallery.BarChart.run()
  const page = within(document.body)
  const select = page.getByTestId('form-chart-pattern-select')
  expect(Object.keys(chartNames)).toHaveLength(28)
  for (const slug of Object.keys(chartNames)) {
    await userEvent.selectOptions(select, slug)
    if (slug === 'kpi-card') {
      expect(page.getByText('120')).toBeTruthy()
      continue
    }
    const plot = page.getByTestId('atlas-chart-plot')
    await waitFor(() => {
      expect(getInstanceByDom(plot)?.getOption().series).not.toHaveLength(0)
      expect(plot.querySelector('svg path')).not.toBeNull()
    })
    const details = page.getByTestId('atlas-table-toggle').closest('details')
    if (!details?.open) await userEvent.click(page.getByTestId('atlas-table-toggle'))
    expect(within(page.getByRole('table')).getAllByRole('row').length).toBeGreaterThan(1)
  }
}, 30000)

test('keyboard range controls and brush actions filter the same rows and reset to all dates', async () => {
  await gallery.ChartBrushing.run()
  const page = within(document.body)
  const table = page.getByRole('table')
  await userEvent.selectOptions(page.getByTestId('form-brush-start-select'), '3')
  await userEvent.selectOptions(page.getByTestId('form-brush-end-select'), '5')
  await waitFor(() => expect(within(table).getAllByRole('row')).toHaveLength(4))
  expect(page.getByRole('status').textContent).toContain('81')
  const plot = getInstanceByDom(page.getByTestId('atlas-chart-plot'))
  plot?.dispatchAction({ type: 'brush', areas: [{ brushType: 'lineX', xAxisIndex: 0, coordRange: [0, 1] }] })
  await waitFor(() => expect(within(table).getAllByRole('row')).toHaveLength(3))
  await userEvent.click(page.getByTestId('brush-range-clear'))
  await waitFor(() => expect(within(table).getAllByRole('row')).toHaveLength(13))
})

test('extending the first Gantt task shifts the dependent task dates and reset restores them', async () => {
  await gallery.GanttChart.run()
  const page = within(document.body)
  await userEvent.click(page.getByTestId('atlas-table-toggle'))
  const lastTask = within(page.getByRole('table')).getAllByRole('row').at(-1)
  const original = lastTask?.textContent
  await userEvent.click(page.getByTestId('gantt-schedule-extend'))
  expect(lastTask?.textContent).not.toBe(original)
  await userEvent.click(page.getByTestId('gantt-schedule-reset'))
  expect(lastTask?.textContent).toBe(original)
})
