import { afterEach, beforeAll, expect, test } from 'vite-plus/test'
import { composeStories, setProjectAnnotations } from '@storybook/react-vite'
import { userEvent, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import * as stories from './combobox.stories'

const annotations = setProjectAnnotations([preview])
const { SelectOnly, Disabled } = composeStories(stories)
beforeAll(annotations.beforeAll)
afterEach(() => document.body.replaceChildren())

test('keyboard candidates skip disabled options and commit only on confirmation', async () => {
  await SelectOnly.run()
  const canvas = within(document.body)
  const field = canvas.getByRole('combobox', { name: '학습할 단어장' })
  field.focus()
  await userEvent.keyboard('{ArrowDown}{ArrowDown}')
  const option = canvas.getByRole('option', { name: '문법' })
  expect(field.getAttribute('aria-activedescendant')).toBe(option.id)
  expect(field.textContent).toBe('단어장 선택')
  await userEvent.keyboard('{Enter}')
  expect(field.textContent).toBe('문법')
  await userEvent.keyboard('{End}{Home}{Escape}')
  expect(field.textContent).toBe('문법')
  await userEvent.keyboard('여')
  expect(field.getAttribute('aria-activedescendant')).toBe(canvas.getByRole('option', { name: '여행 회화' }).id)
  await userEvent.keyboard('{Enter}')
  expect(field.textContent).toBe('여행 회화')
  expect(document.activeElement).toBe(field)
})

test('outside pointer dismisses, option click commits, and external reset controls the value', async () => {
  await SelectOnly.run()
  const canvas = within(document.body)
  const field = canvas.getByRole('combobox')
  await userEvent.click(field)
  await userEvent.click(document.body)
  expect(field.getAttribute('aria-expanded')).toBe('false')
  await userEvent.click(field)
  await userEvent.click(canvas.getByRole('option', { name: '여행 회화 심화' }))
  expect(field.textContent).toBe('여행 회화 심화')
  await userEvent.click(canvas.getByTestId('combobox-example-reset'))
  expect(field.textContent).toBe('단어장 선택')
})

test('disabled combobox stays closed', async () => {
  await Disabled.run()
  const field = within(document.body).getByRole('combobox')
  expect(field.hasAttribute('disabled')).toBe(true)
  await userEvent.click(field)
  expect(field.getAttribute('aria-expanded')).toBe('false')
})
