import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { userEvent, within } from 'storybook/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import preview from '../../../.storybook/preview'
import * as stories from './devlog.stories'

const annotations = setProjectAnnotations([preview])
const { Default: Devlog } = composeStories(stories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('replay restarts both blog elements and preserves the full transcript and heading', async () => {
  await Devlog.run()
  const canvas = within(document.body)
  const original = canvas.getByTestId('devlog-sequence-preview')
  const heading = canvas.getByRole('heading', { name: "Hello World! I'm Junja" })
  const transcript = original.querySelector('code')?.textContent

  expect(transcript?.split('\n')).toHaveLength(6)
  expect(transcript).toContain('블로그를 열었습니다.')
  expect(heading.children[0].getAttribute('aria-hidden')).toBe('true')
  const replay = canvas.getByRole('button', { name: '다시 재생' })
  await userEvent.click(replay)

  expect(original.isConnected).toBe(false)
  expect(heading.isConnected).toBe(false)
  expect(canvas.getByTestId('devlog-sequence-preview').querySelector('code')?.textContent).toBe(transcript)
  expect(canvas.getByRole('heading', { name: "Hello World! I'm Junja" })).toBeTruthy()
  expect(document.activeElement).toBe(replay)
})
