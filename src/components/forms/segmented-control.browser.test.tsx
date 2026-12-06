import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, test, vi } from 'vite-plus/test'
import { userEvent, waitFor, within } from 'storybook/test'
import { SegmentedControl } from './choices'

// The Vue consumer fixture exercises the same initial, select, repeat and reset sequence.
test('a controlled segment emits once for a new selection and stays silent on parent reset', async () => {
  const changed = vi.fn()
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  function Fixture() {
    const [value, setValue] = useState('a')
    return <form>
      <SegmentedControl name="section" label="Section" value={value} required
        options={[{ value:'a', label:'A' }, { value:'locked', label:'Locked', disabled:true }, { value:'b', label:'B' }]}
        onValueChange={next => { changed(next); setValue(next) }} />
      <button type="button" onClick={() => setValue('a')}>Reset section</button>
    </form>
  }
  try {
    root.render(<Fixture />)
    const page = within(host)
    const first = await page.findByRole('radio', { name:'A' })
    const second = page.getByRole('radio', { name:'B' })
    expect(first).toBeChecked()
    expect(changed).toHaveBeenCalledTimes(0)
    await userEvent.click(second)
    expect(second).toBeChecked()
    expect(changed).toHaveBeenCalledExactlyOnceWith('b')
    await userEvent.click(second)
    await userEvent.click(page.getByRole('button', {name:'Reset section'}))
    await waitFor(() => expect(first).toBeChecked())
    expect(changed).toHaveBeenCalledTimes(1)
  } finally { root.unmount(); host.remove() }
})
