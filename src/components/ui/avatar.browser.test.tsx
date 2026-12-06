import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import * as individual from './avatar.stories'
import * as group from './avatar-group.stories'

const annotations = setProjectAnnotations([preview])
const { ImageFailure } = composeStories(individual)
const { Editors } = composeStories(group)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('an unreadable avatar retains its initials and accessible name', async () => {
  await ImageFailure.run()
  const avatar = within(document.body).getByRole('img', { name: '김하늘' })
  await waitFor(() => expect(avatar.querySelector('img')).toBeNull())
  expect(avatar.textContent).toBe('김')
})

test('visible people and overflow names are available in the named group', async () => {
  await Editors.run()
  const list = within(document.body).getByRole('list', { name: '단어장 편집자' })
  expect(within(list).getAllByRole('img')).toHaveLength(3)
  expect(within(list).getByText('+2').getAttribute('aria-hidden')).toBe('true')
  expect(within(list).getByText('외 2명 · 정유진, 홍민서')).toBeTruthy()
})
