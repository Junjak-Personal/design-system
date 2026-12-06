import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { userEvent, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import * as skeleton from './skeleton.stories'

const annotations = setProjectAnnotations([preview])
const { LoadingToContent } = composeStories(skeleton)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('the busy list replaces its placeholders and can be loaded again', async () => {
  await LoadingToContent.run()
  const canvas = within(document.body)
  const list = canvas.getByRole('list', { name: '단어장 편집자' })
  expect(list.getAttribute('aria-busy')).toBe('true')
  expect(within(list).queryAllByRole('listitem')).toHaveLength(0)
  await waitFor(() => expect(list.getAttribute('aria-busy')).toBe('false'), { timeout: 3500 })
  expect(within(list).getByText('김하늘')).toBeTruthy()
  await userEvent.click(canvas.getByTestId('skeleton-list-reload'))
  expect(list.getAttribute('aria-busy')).toBe('true')
})
