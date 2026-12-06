import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { test, expect, vi } from 'vite-plus/test'
import { within, userEvent } from 'storybook/test'
import { MatrixPicker, type MatrixPoint } from './matrix-picker'

test('matrix selection follows both axes and submits one coordinate', async () => {
  const changed = vi.fn()
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  function Fixture() {
    const [value, setValue] = useState<MatrixPoint | null>(null)
    return <form><MatrixPicker label="Taste" name="taste" value={value} required
      xAxis={{label:'Body', low:'Light', high:'Full'}} yAxis={{label:'Aroma', low:'Low', high:'High'}}
      onValueChange={point => { changed(point); setValue(point) }} /></form>
  }
  try {
    root.render(<Fixture />)
    const page = within(host)
    const corner = await page.findByRole('radio', {name:'Body 1 · Aroma 5'})
    const form = host.querySelector('form')!
    expect(form.checkValidity()).toBe(false)
    await userEvent.click(corner)
    corner.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowDown', bubbles:true, cancelable:true}))
    expect(new FormData(form).getAll('taste')).toEqual(['1,4'])
    const below = page.getByRole('radio', {name:'Body 1 · Aroma 4'})
    expect(document.activeElement).toBe(below)
    below.dispatchEvent(new KeyboardEvent('keydown', {key:'ArrowLeft', bubbles:true, cancelable:true}))
    expect(changed).toHaveBeenCalledTimes(2)
    expect(form.checkValidity()).toBe(true)
    expect(page.getByRole('status')).toHaveTextContent('Body 1 · Aroma 4')
  } finally { root.unmount(); host.remove() }
})
